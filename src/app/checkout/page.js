'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Lock,
  ArrowRight,
  ShoppingBag,
  Smartphone,
  Building2,
  Banknote,
  ShieldCheck,
  Home,
  Briefcase,
  Truck,
  X,
  Loader2,
  MapPin,
  Plus,
  Trash2,
  Pencil,
} from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import CustomSelect from '@/components/ui/CustomSelect';
import {
  confirmOrderPayment,
  createAddress,
  deleteAddress,
  fetchAddresses,
  fetchStorefrontConfig,
  lookupPincode,
  placeOrder,
  setDefaultAddress,
  updateAddress,
  validateOfferCode,
} from '@/lib/api';
import { formatPrice } from '@/lib/format';

const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

const BANKS = ['SBI', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak', 'Federal Bank'];

const FIELD_ID_MAP = {
  fullName: 'co-fullname',
  phone: 'co-phone',
  postalCode: 'co-pincode',
  city: 'co-city',
  state: 'co-state',
  address: 'co-address',
  email: 'co-email',
};

const FIELD_ORDER = ['fullName', 'phone', 'postalCode', 'city', 'state', 'address', 'email'];

const GUEST_ADDRESS_KEY = 'icon_guest_address';

function cleanTenDigits(val) {
  let d = String(val || '').replace(/\D/g, '');
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2);
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

function getInputClass(hasError, extra = '') {
  return `w-full h-11 rounded-xl border bg-white text-[13.5px] text-[#111311] placeholder:text-[#969e95] focus:outline-none focus:ring-2 transition-colors ${
    hasError
      ? 'border-[#b94a3e] ring-1 ring-[#b94a3e]/20 focus:border-[#b94a3e] focus:ring-[#b94a3e]/15'
      : 'border-[#d6dcd4] focus:border-forest focus:ring-forest/10'
  } ${extra}`;
}

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="mt-1.5 flex items-center gap-1 text-[11.5px] font-medium text-[#b94a3e] leading-snug"
    >
      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
      <span>{message}</span>
    </p>
  );
}

export default function CheckoutPage() {
  const { cart, refreshCart, showToast } = useCart();
  const { user, loading: authLoading, isAuthenticated, openAuthModal } = useAuth();

  // Saved addresses (Amazon-style address book)
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [addressesLoaded, setAddressesLoaded] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState('');
  const [makeDefaultAddr, setMakeDefaultAddr] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);

  const [storeConfig, setStoreConfig] = useState({
    freeShippingThreshold: 1999,
    payments: {
      codEnabled: true,
      codFee: 150,
      upiEnabled: true,
      upiId: 'icon@upi',
      upiPayeeName: 'Icon Studio',
      phonepeEnabled: true,
    },
  });

  // Amazon/Flipkart accordion step: 1 = Address, 2 = Payment
  const [activeStep, setActiveStep] = useState(1);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    landmark: '',
    city: '',
    state: 'Kerala',
    postalCode: '',
    addressType: 'Home',
    country: 'India',
    paymentMethod: 'PhonePe / Net Banking',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [order, setOrder] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);

  const step1Ref = useRef(null);
  const step2Ref = useRef(null);

  // Interactive PhonePe Gateway Modal state
  const [phonepeOrder, setPhonepeOrder] = useState(null);
  const [phonepeTab, setPhonepeTab] = useState('upi');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [phonepeProcessing, setPhonepeProcessing] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  // Auto Pincode Lookup state
  const [pinLoading, setPinLoading] = useState(false);
  const [pinMeta, setPinMeta] = useState(null);
  const [pinError, setPinError] = useState('');

  useEffect(() => {
    fetchStorefrontConfig()
      .then((res) => {
        if (res?.data) {
          setStoreConfig({
            freeShippingThreshold: res.data.freeShippingThreshold ?? 1999,
            payments: {
              codEnabled: res.data.payments?.codEnabled !== false,
              codFee:
                typeof res.data.payments?.codFee === 'number'
                  ? res.data.payments.codFee
                  : 150,
              upiEnabled: res.data.payments?.upiEnabled !== false,
              upiId: res.data.payments?.upiId || 'icon@upi',
              upiPayeeName: res.data.payments?.upiPayeeName || 'Icon Studio',
              phonepeEnabled: res.data.payments?.phonepeEnabled !== false,
            },
          });
        }
      })
      .catch(() => { });
  }, []);

  // Guest ordering enabled — customers enter phone & delivery details directly at checkout

  const applyAddressToForm = (addr) => {
    if (!addr) return;
    setForm((prev) => ({
      ...prev,
      fullName: addr.fullName || '',
      phone: cleanTenDigits(addr.phone || ''),
      email: addr.email || '',
      address: addr.address || '',
      landmark: addr.landmark || '',
      city: addr.city || '',
      state: addr.state || 'Kerala',
      postalCode: String(addr.postalCode || '').replace(/\D/g, '').slice(0, 6),
      addressType: addr.addressType === 'Work' ? 'Work' : 'Home',
      country: addr.country || 'India',
    }));
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedAddresses([]);
      setAddressesLoaded(false);
      // Restore guest's previous delivery details from this browser for quick repeat checkout
      try {
        const raw = window.localStorage.getItem(GUEST_ADDRESS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            applyAddressToForm(parsed);
          }
        }
      } catch {
        // Ignore storage errors
      }
      return;
    }
    let cancelled = false;
    fetchAddresses()
      .then((res) => {
        if (cancelled) return;
        const list = res.data || [];
        setSavedAddresses(list);
        setAddressesLoaded(true);
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
          applyAddressToForm(def);
          setShowAddressForm(false);
        } else {
          setShowAddressForm(true);
          setMakeDefaultAddr(true);
          setForm((prev) => ({
            ...prev,
            fullName: prev.fullName || user?.name || '',
            email: prev.email || user?.email || '',
            phone: prev.phone || cleanTenDigits(user?.phone || ''),
          }));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setAddressesLoaded(true);
          setShowAddressForm(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, user]);

  // Automatic Pincode -> City / State / Locality lookup (Amazon / Flipkart UX)
  useEffect(() => {
    const pin = form.postalCode;
    if (pin.length !== 6) {
      setPinMeta(null);
      setPinError('');
      return;
    }

    let cancelled = false;
    setPinLoading(true);
    setPinError('');

    lookupPincode(pin)
      .then((res) => {
        if (cancelled) return;
        const data = res?.data;
        if (!data) return;
        setPinMeta(data);
        setForm((prev) => ({
          ...prev,
          city: data.city || data.district || prev.city,
          state: data.state || prev.state,
          country: data.country || 'India',
        }));
      })
      .catch((err) => {
        if (cancelled) return;
        setPinMeta(null);
        setPinError(err.message || 'Pincode not found.');
      })
      .finally(() => {
        if (!cancelled) setPinLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [form.postalCode]);

  const codFeeAmount = storeConfig.payments.codFee ?? 150;
  const discountAmount = appliedPromo ? Math.round(appliedPromo.discountAmount || 0) : 0;
  const discountedSubtotal = Math.max(0, Math.round(cart.subtotal - discountAmount));
  const shippingAmount = discountedSubtotal >= storeConfig.freeShippingThreshold ? 0 : 99;
  const activeCodFee = form.paymentMethod === 'Cash on Delivery' ? codFeeAmount : 0;
  const grandTotal = Math.round(discountedSubtotal + shippingAmount + activeCodFee);

  const handleCopy = (key, text) => {
    navigator.clipboard?.writeText(text).catch(() => { });
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const handleApplyPromo = async () => {
    setPromoError('');
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError('Please enter a promo code first.');
      return;
    }
    setPromoLoading(true);
    try {
      const res = await validateOfferCode(code, cart.subtotal);
      setAppliedPromo(res.data);
      showToast(`${res.data.code} applied`);
    } catch (err) {
      setAppliedPromo(null);
      const msg = err.message || 'Invalid promo code.';
      setPromoError(msg);
      showToast(msg, 'error');
    } finally {
      setPromoLoading(false);
    }
  };

  const clearFieldError = (name) => {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      if (Object.keys(next).length === 0) {
        setError('');
      }
      return next;
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    clearFieldError(name);
    if (name === 'phone') {
      setForm((prev) => ({ ...prev, phone: cleanTenDigits(value) }));
      return;
    }
    if (name === 'postalCode') {
      setForm((prev) => ({ ...prev, postalCode: value.replace(/\D/g, '').slice(0, 6) }));
      return;
    }
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const focusInvalidField = (fieldKey) => {
    if (typeof document === 'undefined' || !fieldKey) return;
    const el = document.getElementById(FIELD_ID_MAP[fieldKey] || fieldKey);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => el.focus?.({ preventScroll: true }), 220);
    }
  };

  const validateAddressStep = () => {
    const errors = {};
    if (!form.fullName.trim()) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!form.phone) {
      errors.phone = 'Please enter your 10-digit mobile number.';
    } else if (!/^[6-9]\d{9}$/.test(form.phone)) {
      errors.phone =
        form.phone.length < 10
          ? `Enter all 10 digits (${form.phone.length}/10 entered).`
          : 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.';
    }
    if (!form.postalCode) {
      errors.postalCode = 'Please enter your 6-digit pincode.';
    } else if (!/^\d{6}$/.test(form.postalCode)) {
      errors.postalCode = `Pincode must be 6 digits (${form.postalCode.length}/6 entered).`;
    }
    if (!form.city.trim()) {
      errors.city = 'Please enter your city or district.';
    }
    if (!form.state.trim()) {
      errors.state = 'Please select your state.';
    }
    if (!form.address.trim()) {
      errors.address = 'Please enter your house/flat number and street address.';
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address or leave this blank.';
    }

    const firstKey = FIELD_ORDER.find((key) => errors[key]) || '';
    const firstMessage = firstKey ? errors[firstKey] : '';
    const count = Object.keys(errors).length;
    const summaryMessage =
      count > 1
        ? `${firstMessage} (+${count - 1} more ${count - 1 === 1 ? 'field' : 'fields'} need attention)`
        : firstMessage;

    return { errors, firstKey, firstMessage, summaryMessage };
  };

  const handleValidationFailure = (result, shouldFocus = true) => {
    setFieldErrors(result.errors);
    setError(result.summaryMessage);
    showToast(result.firstMessage, 'error');
    if (shouldFocus && result.firstKey) {
      focusInvalidField(result.firstKey);
    }
  };

  const scrollToStep = (ref) => {
    if (typeof window === 'undefined') return;
    setTimeout(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectSavedAddress = (addr) => {
    setSelectedAddressId(addr._id);
    applyAddressToForm(addr);
    setShowAddressForm(false);
    setEditingAddressId('');
    setFieldErrors({});
    setError('');
  };

  const handleOpenNewAddress = () => {
    setEditingAddressId('');
    setShowAddressForm(true);
    setMakeDefaultAddr(savedAddresses.length === 0);
    setForm((prev) => ({
      ...prev,
      fullName: user?.name || '',
      phone: cleanTenDigits(user?.phone || ''),
      email: user?.email || '',
      address: '',
      landmark: '',
      city: '',
      state: 'Kerala',
      postalCode: '',
      addressType: 'Home',
    }));
    setFieldErrors({});
    setError('');
  };

  const handleEditSavedAddress = (addr) => {
    setEditingAddressId(addr._id);
    setMakeDefaultAddr(Boolean(addr.isDefault));
    applyAddressToForm(addr);
    setShowAddressForm(true);
    setFieldErrors({});
    setError('');
  };

  const handleSaveAddressAndContinue = async () => {
    const result = validateAddressStep();
    if (result.firstKey) {
      handleValidationFailure(result, true);
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone,
      email: form.email.trim(),
      address: form.address.trim(),
      landmark: form.landmark.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode,
      addressType: form.addressType,
      country: form.country,
      isDefault: makeDefaultAddr,
    };

    // Guest checkout: validate locally, remember in browser, and advance immediately to Payment
    if (!isAuthenticated) {
      try {
        window.localStorage.setItem(GUEST_ADDRESS_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage errors
      }
      setFieldErrors({});
      setError('');
      setActiveStep(2);
      scrollToStep(step2Ref);
      return;
    }

    setSavingAddress(true);
    setFieldErrors({});
    setError('');
    try {
      const res = editingAddressId
        ? await updateAddress(editingAddressId, payload)
        : await createAddress(payload);
      const list = res.data || [];
      setSavedAddresses(list);
      const chosen = editingAddressId
        ? list.find((a) => a._id === editingAddressId)
        : list.find((a) => a.isDefault && makeDefaultAddr) ||
          list.find((a) => a.postalCode === form.postalCode && a.address === form.address.trim()) ||
          list[0];
      if (chosen) {
        setSelectedAddressId(chosen._id);
        applyAddressToForm(chosen);
      }
      setShowAddressForm(false);
      setEditingAddressId('');
      showToast(editingAddressId ? 'Address updated' : 'Address saved');
      setActiveStep(2);
      scrollToStep(step2Ref);
    } catch (saveErr) {
      const msg = saveErr.message || 'Could not save address. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSavingAddress(false);
    }
  };

  const handleMakeDefault = async (addrId) => {
    try {
      const res = await setDefaultAddress(addrId);
      setSavedAddresses(res.data || []);
      showToast('Default delivery address updated');
    } catch (err) {
      showToast(err.message || 'Could not update default address', 'error');
    }
  };

  const handleDeleteSavedAddress = async (addrId) => {
    try {
      const res = await deleteAddress(addrId);
      const list = res.data || [];
      setSavedAddresses(list);
      if (selectedAddressId === addrId) {
        if (list.length > 0) {
          const def = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(def._id);
          applyAddressToForm(def);
        } else {
          setSelectedAddressId('');
          setShowAddressForm(true);
        }
      }
      showToast('Address removed');
    } catch (err) {
      showToast(err.message || 'Could not remove address', 'error');
    }
  };

  const handleProceedToPayment = () => {
    const result = validateAddressStep();
    if (result.firstKey) {
      setShowAddressForm(true);
      handleValidationFailure(result, false);
      setTimeout(() => focusInvalidField(result.firstKey), 80);
      return;
    }
    setFieldErrors({});
    setError('');
    setActiveStep(2);
    scrollToStep(step2Ref);
  };

  const handlePlaceOrder = async (e) => {
    e?.preventDefault();
    const result = validateAddressStep();
    if (result.firstKey) {
      setActiveStep(1);
      setShowAddressForm(true);
      handleValidationFailure(result, false);
      setTimeout(() => focusInvalidField(result.firstKey), 100);
      return;
    }
    setFieldErrors({});
    setError('');
    setSubmitting(true);
    try {
      const res = await placeOrder({
        shippingAddress: {
          fullName: form.fullName.trim(),
          phone: form.phone,
          email: form.email.trim(),
          address: form.address.trim(),
          landmark: form.landmark.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.postalCode,
          addressType: form.addressType,
          country: form.country,
        },
        makeDefaultAddress: makeDefaultAddr,
        paymentMethod: form.paymentMethod,
        promoCode: appliedPromo?.code || undefined,
      });

      const created = res.data;
      await refreshCart();

      if (form.paymentMethod === 'PhonePe / Net Banking') {
        if (res.paymentMeta?.mode === 'redirect' && res.paymentMeta?.redirectUrl) {
          window.location.href = res.paymentMeta.redirectUrl;
          return;
        }
        setPhonepeOrder({
          order: created,
          txnId: res.paymentMeta?.merchantTransactionId || `PP_${created.orderNumber}`,
        });
        return;
      }

      setOrder(created);
      showToast('Order placed successfully');
    } catch (err) {
      const msg = err.message || 'Unable to place your order. Please try again.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePhonePeConfirm = async (outcome) => {
    if (!phonepeOrder) return;
    if (outcome === 'cancel') {
      setOrder(phonepeOrder.order);
      setPhonepeOrder(null);
      showToast('Order saved — payment pending');
      return;
    }
    setPhonepeProcessing(true);
    try {
      const ref = `${phonepeOrder.txnId}_${phonepeTab === 'netbanking' ? selectedBank.replace(/\s+/g, '') : 'UPI'}`;
      const res = await confirmOrderPayment(phonepeOrder.order.orderNumber, {
        reference: ref,
        status: 'Paid',
      });
      setOrder(res.data);
      setPhonepeOrder(null);
      showToast('Payment successful · Order confirmed');
    } catch (err) {
      setOrder(phonepeOrder.order);
      setPhonepeOrder(null);
      showToast(err.message || 'Could not confirm payment. Order saved as pending.', 'error');
    } finally {
      setPhonepeProcessing(false);
    }
  };

  // ORDER SUCCESS VIEW
  if (order) {
    const estDate = order.tracking?.estimatedDelivery
      ? new Date(order.tracking.estimatedDelivery).toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      })
      : '3–5 business days';
    return (
      <div className="mx-auto max-w-2xl px-5 pt-28 md:pt-32 pb-20 text-center">
        <div className="w-16 h-16 rounded-full bg-forest text-limepill flex items-center justify-center mx-auto mb-5 shadow-md">
          <Check className="w-8 h-8 stroke-[2.4]" />
        </div>
        <p className="text-[11px] uppercase tracking-[0.2em] text-forest font-semibold mb-2">
          ORDER CONFIRMED
        </p>
        <h1 className="font-serif text-[44px] sm:text-[52px] leading-tight text-[#111311]">
          Thank you, {order.shippingAddress.fullName.split(' ')[0]}.
        </h1>
        <p className="mt-2.5 text-sm text-[#60695f] max-w-md mx-auto">
          We&apos;ve received your order and sent confirmation updates for{' '}
          <strong className="text-[#111311]">{order.shippingAddress.phone}</strong>.
        </p>

        <div className="mt-8 rounded-[22px] bg-surface-card border border-surface-border p-6 text-left space-y-3.5">
          <div className="flex items-center justify-between text-sm pb-3 border-b border-surface-border">
            <span className="text-[#6b6e6a]">Order ID</span>
            <div className="flex items-center gap-2">
              <span className="font-mono font-semibold text-forest">{order.orderNumber}</span>
              <button
                type="button"
                onClick={() => handleCopy('order', order.orderNumber)}
                className="text-[11px] font-medium text-forest hover:underline inline-flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                {copiedKey === 'order' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <div className="flex justify-between text-sm pb-3 border-b border-surface-border">
            <span className="text-[#6b6e6a]">Payment</span>
            <span className="font-medium text-right">
              {order.paymentMethod}{' '}
              <span
                className={`ml-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${order.paymentStatus === 'Paid'
                  ? 'bg-forest/10 text-forest'
                  : 'bg-amber-100 text-amber-800'
                  }`}
              >
                {order.paymentStatus}
              </span>
            </span>
          </div>
          <div className="flex justify-between text-sm pb-3 border-b border-surface-border">
            <span className="text-[#6b6e6a]">Estimated Delivery</span>
            <span className="font-medium text-forest">{estDate}</span>
          </div>
          <div className="flex justify-between text-sm pb-3 border-b border-surface-border gap-4">
            <span className="text-[#6b6e6a] shrink-0">Deliver To</span>
            <span className="font-medium text-right">
              {order.shippingAddress.address}, {order.shippingAddress.city},{' '}
              {order.shippingAddress.state} {order.shippingAddress.postalCode}
            </span>
          </div>
          {order.codFee > 0 && (
            <div className="flex justify-between text-sm pb-3 border-b border-surface-border">
              <span className="text-[#6b6e6a]">COD Handling Fee</span>
              <span className="font-medium">{formatPrice(order.codFee)}</span>
            </div>
          )}
          <div className="flex justify-between text-base pt-1">
            <span className="font-medium">Total {order.paymentStatus === 'Paid' ? 'Paid' : 'Payable'}</span>
            <span className="font-semibold text-forest">{formatPrice(order.totalPrice)}</span>
          </div>
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href={`/track?order=${encodeURIComponent(order.orderNumber)}`}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-forest text-white text-sm font-medium hover:bg-forest-light transition-colors"
          >
            <Truck className="w-4 h-4" />
            Track Your Order
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-7 py-3 rounded-full border border-surface-border bg-white text-sm font-medium hover:border-forest transition-colors"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  // EMPTY CART (guest & signed-in customers check out directly with mobile number)
  if (cart.items.length === 0 && !phonepeOrder) {
    return (
      <div className="mx-auto max-w-xl px-5 pt-32 pb-20 text-center">
        <ShoppingBag className="w-10 h-10 text-[#6b6e6a] mx-auto mb-4 stroke-[1.4]" />
        <h1 className="font-serif text-[40px] text-[#111311] mb-2">No items to check out</h1>
        <p className="text-sm text-[#6b6e6a] mb-7">
          Add at least one mobile case to your bag before proceeding to checkout.
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-forest text-white text-sm font-medium"
        >
          Explore Cases
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1260px] px-4 sm:px-8 lg:px-10 pt-[108px] sm:pt-[118px] md:pt-[126px] pb-16">
      {/* Header & Progress Bar */}
      <div className="mb-7 pb-5 border-b border-surface-border flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.18em] text-forest font-semibold mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            SECURE CHECKOUT
          </p>
          <h1 className="font-serif text-[40px] sm:text-[48px] leading-none text-[#111311]">
            Complete your order
          </h1>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-medium">
          <span
            className={`px-3 py-1 rounded-full ${activeStep >= 1 ? 'bg-forest text-white' : 'bg-surface-card text-[#6b736a]'
              }`}
          >
            1. Address
          </span>
          <span className="text-[#c5ccc3]">—</span>
          <span
            className={`px-3 py-1 rounded-full ${activeStep >= 2 ? 'bg-forest text-white' : 'bg-surface-card text-[#6b736a]'
              }`}
          >
            2. Payment
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10">
        {/* LEFT COLUMN — Amazon / Flipkart Step Cards */}
        <div className="lg:col-span-7 space-y-5">
          {/* STEP 1: DELIVERY ADDRESS */}
          <section
            ref={step1Ref}
            className="scroll-mt-[110px] rounded-[22px] border border-surface-border bg-white overflow-hidden"
          >
            <div
              className={`px-5 sm:px-7 py-4 flex items-center justify-between gap-3 ${activeStep === 1 ? 'bg-forest text-white' : 'bg-[#f6f8f4] text-[#111311]'
                }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${activeStep === 1
                    ? 'bg-limepill text-forest'
                    : 'bg-forest text-white'
                    }`}
                >
                  {activeStep > 1 ? <Check className="w-3.5 h-3.5 stroke-[2.6]" /> : '1'}
                </span>
                <h2 className="text-sm sm:text-[15px] font-semibold tracking-wide">
                  Delivery Address
                </h2>
              </div>
              {activeStep > 1 && (
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="text-xs font-semibold text-forest hover:underline"
                >
                  Change
                </button>
              )}
            </div>

            {activeStep > 1 ? (
              <div className="px-5 sm:px-7 py-4 text-xs sm:text-sm text-[#434b43] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#111311]">
                    {form.fullName}{' '}
                    <span className="ml-1.5 px-2 py-0.5 rounded-full bg-surface-card text-[10px] uppercase tracking-wider text-[#555e55]">
                      {form.addressType}
                    </span>
                  </p>
                  <p className="mt-0.5">
                    {form.address}
                    {form.landmark ? `, ${form.landmark}` : ''}, {form.city}, {form.state} —{' '}
                    {form.postalCode}
                  </p>
                </div>
                <p className="text-xs font-semibold text-forest shrink-0">+91 {form.phone}</p>
              </div>
            ) : !showAddressForm && savedAddresses.length > 0 ? (
              <div className="p-5 sm:p-6 space-y-3.5">
                {savedAddresses.map((addr) => {
                  const isSelected = selectedAddressId === addr._id;
                  return (
                    <div
                      key={addr._id}
                      onClick={() => handleSelectSavedAddress(addr)}
                      className={`rounded-2xl border p-4 cursor-pointer transition-all ${
                        isSelected
                          ? 'border-forest bg-[#f6f9f4] ring-1 ring-forest/15'
                          : 'border-[#dde3db] bg-white hover:border-forest/45'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="savedAddress"
                          checked={isSelected}
                          onChange={() => handleSelectSavedAddress(addr)}
                          className="mt-1 accent-[#123123]"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#111311]">
                              {addr.fullName}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-surface-card text-[10px] font-semibold uppercase tracking-wider text-[#555e55]">
                              {addr.addressType || 'Home'}
                            </span>
                            {addr.isDefault && (
                              <span className="px-2 py-0.5 rounded-full bg-forest text-limepill text-[10px] font-semibold uppercase tracking-wider">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[#4b544a] leading-relaxed">
                            {addr.address}
                            {addr.landmark ? `, ${addr.landmark}` : ''}, {addr.city},{' '}
                            {addr.state} — <strong>{addr.postalCode}</strong>
                          </p>
                          <p className="mt-1 text-xs font-medium text-[#1b241c] font-mono">
                            {addr.phone}
                          </p>

                          <div
                            className="mt-3 pt-2.5 border-t border-[#e7ece5] flex flex-wrap items-center gap-4 text-[11.5px] font-medium"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {!addr.isDefault && (
                              <button
                                type="button"
                                onClick={() => handleMakeDefault(addr._id)}
                                className="text-forest hover:underline"
                              >
                                Set as default
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => handleEditSavedAddress(addr)}
                              className="inline-flex items-center gap-1 text-[#4c554b] hover:text-forest"
                            >
                              <Pencil className="w-3 h-3" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteSavedAddress(addr._id)}
                              className="inline-flex items-center gap-1 text-[#7b4640] hover:text-badge-sale"
                            >
                              <Trash2 className="w-3 h-3" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d] text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={handleOpenNewAddress}
                    className="inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-full border border-dashed border-[#b9c4b6] hover:border-forest text-xs font-semibold text-forest transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    Add a new address
                  </button>

                  <button
                    type="button"
                    onClick={handleProceedToPayment}
                    className="inline-flex items-center justify-center gap-2 px-7 h-11 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors"
                  >
                    Deliver to this address
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-5 sm:p-7 space-y-5">
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d] text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}
                {savedAddresses.length > 0 && (
                  <div className="flex items-center justify-between pb-2 border-b border-[#eef1ec]">
                    <p className="text-xs font-semibold text-[#123123]">
                      {editingAddressId ? 'Edit delivery address' : 'Add a new delivery address'}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddressForm(false);
                        setEditingAddressId('');
                        setFieldErrors({});
                        setError('');
                        const chosen =
                          savedAddresses.find((a) => a._id === selectedAddressId) ||
                          savedAddresses[0];
                        if (chosen) applyAddressToForm(chosen);
                      }}
                      className="text-xs font-medium text-forest hover:underline"
                    >
                      Back to saved addresses
                    </button>
                  </div>
                )}
                {/* Row 1: Contact Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="co-fullname"
                      className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                    >
                      Full Name <span className="text-badge-sale">*</span>
                    </label>
                    <input
                      id="co-fullname"
                      required
                      name="fullName"
                      autoComplete="name"
                      aria-invalid={Boolean(fieldErrors.fullName)}
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Full name"
                      className={getInputClass(Boolean(fieldErrors.fullName), 'px-3.5')}
                    />
                    <FieldError message={fieldErrors.fullName} />
                  </div>
                  <div>
                    <label
                      htmlFor="co-phone"
                      className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                    >
                      Mobile Number <span className="text-badge-sale">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="absolute left-3.5 text-[12.5px] font-semibold text-forest border-r border-[#dde3db] pr-2.5 select-none">
                        +91
                      </span>
                      <input
                        id="co-phone"
                        required
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        aria-invalid={Boolean(fieldErrors.phone)}
                        maxLength={10}
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="10-digit mobile number"
                        className={getInputClass(Boolean(fieldErrors.phone), 'pl-[56px] pr-3.5 tabular-nums')}
                      />
                    </div>
                    <FieldError message={fieldErrors.phone} />
                  </div>
                </div>

                {/* Row 2: Pincode First (Flipkart / Amazon / Instamart flow) */}
                <div className="space-y-2.5">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
                    <div>
                      <label
                        htmlFor="co-pincode"
                        className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                      >
                        Pincode <span className="text-badge-sale">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="co-pincode"
                          required
                          name="postalCode"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          aria-invalid={Boolean(fieldErrors.postalCode)}
                          maxLength={6}
                          value={form.postalCode}
                          onChange={handleChange}
                          placeholder="6-digit pincode"
                          className={getInputClass(Boolean(fieldErrors.postalCode), 'pl-3.5 pr-9 tabular-nums')}
                        />
                        {pinLoading && (
                          <Loader2 className="w-4 h-4 text-forest animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
                        )}
                        {!pinLoading && pinMeta && (
                          <CheckCircle2 className="w-4 h-4 text-forest absolute right-3 top-1/2 -translate-y-1/2" />
                        )}
                      </div>
                      <FieldError message={fieldErrors.postalCode} />
                    </div>

                    <div>
                      <label
                        htmlFor="co-city"
                        className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                      >
                        City / District <span className="text-badge-sale">*</span>
                      </label>
                      <input
                        id="co-city"
                        required
                        name="city"
                        autoComplete="address-level2"
                        aria-invalid={Boolean(fieldErrors.city)}
                        value={form.city}
                        onChange={handleChange}
                        placeholder="Auto-fills"
                        className={getInputClass(Boolean(fieldErrors.city), 'px-3.5')}
                      />
                      <FieldError message={fieldErrors.city} />
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                      <label
                        htmlFor="co-state"
                        className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                      >
                        State <span className="text-badge-sale">*</span>
                      </label>
                      <CustomSelect
                        id="co-state"
                        value={form.state}
                        onChange={(val) => {
                          clearFieldError('state');
                          setForm((prev) => ({ ...prev, state: val }));
                        }}
                        options={
                          !INDIAN_STATES.includes(form.state) && form.state
                            ? [form.state, ...INDIAN_STATES]
                            : INDIAN_STATES
                        }
                        searchable
                        align="right"
                        ariaLabel="Select state"
                      />
                      <FieldError message={fieldErrors.state} />
                    </div>
                  </div>

                  {/* Live Pincode Detection & Area Chips */}
                  {pinError && (
                    <p
                      role="alert"
                      className="flex items-center gap-1.5 text-[11.5px] text-[#b94a3e] font-medium"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{pinError}</span>
                    </p>
                  )}
                  {pinMeta && !pinError && (
                    <div className="rounded-xl bg-[#f5f8f4] border border-[#dfe8dc] px-3.5 py-2.5 flex flex-col gap-2">
                      <p className="text-[11.5px] text-forest font-medium flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          <strong>{pinMeta.city}</strong>, {pinMeta.state}
                          {pinMeta.block && pinMeta.block !== pinMeta.city
                            ? ` · ${pinMeta.block}`
                            : ''}
                        </span>
                      </p>
                      {pinMeta.areas?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10.5px] text-[#646e63] mr-0.5">Area:</span>
                          {pinMeta.areas.map((area) => {
                            const selected =
                              form.landmark.toLowerCase().includes(area.toLowerCase());
                            return (
                              <button
                                key={area}
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({
                                    ...prev,
                                    landmark: area,
                                  }))
                                }
                                className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                                  selected
                                    ? 'bg-forest text-white border-forest'
                                    : 'bg-white border-[#cdd8c9] text-[#354035] hover:border-forest hover:text-forest'
                                }`}
                              >
                                {area}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Row 3: House / Street */}
                <div>
                  <label
                    htmlFor="co-address"
                    className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                  >
                    Flat / House No., Building, Road <span className="text-badge-sale">*</span>
                  </label>
                  <input
                    id="co-address"
                    required
                    name="address"
                    autoComplete="street-address"
                    aria-invalid={Boolean(fieldErrors.address)}
                    value={form.address}
                    onChange={handleChange}
                    placeholder="House name / flat number, street"
                    className={getInputClass(Boolean(fieldErrors.address), 'px-3.5')}
                  />
                  <FieldError message={fieldErrors.address} />
                </div>

                {/* Row 4: Optional Locality & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="co-landmark"
                      className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                    >
                      Area / Landmark{' '}
                      <span className="text-[#8a9189] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="co-landmark"
                      name="landmark"
                      value={form.landmark}
                      onChange={handleChange}
                      placeholder="Near junction, school or mosque"
                      className={getInputClass(false, 'px-3.5')}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="co-email"
                      className="block text-[12px] font-medium text-[#2f372f] mb-1.5"
                    >
                      Email <span className="text-[#8a9189] font-normal">(Optional)</span>
                    </label>
                    <input
                      id="co-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      aria-invalid={Boolean(fieldErrors.email)}
                      value={form.email}
                      onChange={handleChange}
                      placeholder="Invoice copy (optional)"
                      className={getInputClass(Boolean(fieldErrors.email), 'px-3.5')}
                    />
                    <FieldError message={fieldErrors.email} />
                  </div>
                </div>

                {/* Default Address Checkbox (signed-in address book only) */}
                {isAuthenticated && (
                  <label className="inline-flex items-center gap-2 text-xs text-[#3b443b] cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={makeDefaultAddr}
                      onChange={(e) => setMakeDefaultAddr(e.target.checked)}
                      className="rounded accent-[#123123]"
                    />
                    Make this my default delivery address
                  </label>
                )}

                {/* Inline summary error right above the Save & Continue CTA */}
                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 px-3.5 py-2.5 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d] text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Row 5: Save As + Continue CTA */}
                <div className="pt-2 border-t border-[#eef1ec] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[11.5px] text-[#6d766c] mr-1">Save as:</span>
                    {[
                      { label: 'Home', icon: Home },
                      { label: 'Work', icon: Briefcase },
                    ].map(({ label, icon: Icon }) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, addressType: label }))}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors ${
                          form.addressType === label
                            ? 'border-forest bg-forest/10 text-forest'
                            : 'border-[#d6dcd4] text-[#555e55] hover:border-forest/40'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    disabled={savingAddress}
                    onClick={handleSaveAddressAndContinue}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 h-11 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium transition-colors disabled:opacity-60"
                  >
                    {savingAddress ? 'Saving...' : 'Save & Continue'}
                    {!savingAddress && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* STEP 2: PAYMENT METHOD */}
          <section
            ref={step2Ref}
            className="scroll-mt-[110px] rounded-[22px] border border-surface-border bg-white overflow-hidden"
          >
            <div
              className={`px-5 sm:px-7 py-4 flex items-center gap-3 ${activeStep === 2 ? 'bg-forest text-white' : 'bg-[#f6f8f4] text-[#555e55]'
                }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${activeStep === 2 ? 'bg-limepill text-forest' : 'bg-[#dce2d9] text-[#555e55]'
                  }`}
              >
                2
              </span>
              <h2 className="text-sm sm:text-[15px] font-semibold tracking-wide">
                Payment Method
              </h2>
            </div>

            {activeStep === 2 && (
              <div className="p-5 sm:p-7 space-y-4">
                {/* OPTION 1: ONLINE PAYMENT (PHONEPE GATEWAY) */}
                {storeConfig.payments.phonepeEnabled && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMethod: 'PhonePe / Net Banking',
                      }))
                    }
                    className={`w-full text-left flex items-center gap-4 p-4 sm:p-5 rounded-2xl border transition-all focus:outline-none ${
                      form.paymentMethod === 'PhonePe / Net Banking'
                        ? 'border-forest bg-[#f6f9f4] shadow-[0_0_0_1px_#123123]'
                        : 'border-[#dde3db] bg-white hover:border-[#aeb9aa]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        form.paymentMethod === 'PhonePe / Net Banking'
                          ? 'border-forest'
                          : 'border-[#b9c2b6]'
                      }`}
                    >
                      {form.paymentMethod === 'PhonePe / Net Banking' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-forest" />
                      )}
                    </span>

                    <div className="w-10 h-10 rounded-xl bg-[#5f259f]/10 text-[#5f259f] flex items-center justify-center shrink-0">
                      <Smartphone className="w-5 h-5 stroke-[1.8]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-semibold text-[#111311]">
                          Online Payment
                        </span>
                        <span className="text-[11px] font-semibold text-[#5f259f] tracking-wide">
                          PhonePe
                        </span>
                      </div>
                      <p className="text-xs text-[#646d63] mt-0.5 leading-relaxed">
                        UPI, Debit / Credit Cards, Net Banking &amp; Wallets
                      </p>
                    </div>
                  </button>
                )}

                {/* OPTION 2: CASH ON DELIVERY (+₹150 HANDLING FEE) */}
                {storeConfig.payments.codEnabled && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        paymentMethod: 'Cash on Delivery',
                      }))
                    }
                    className={`w-full text-left flex items-center gap-4 p-4 sm:p-5 rounded-2xl border transition-all focus:outline-none ${
                      form.paymentMethod === 'Cash on Delivery'
                        ? 'border-forest bg-[#f6f9f4] shadow-[0_0_0_1px_#123123]'
                        : 'border-[#dde3db] bg-white hover:border-[#aeb9aa]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                        form.paymentMethod === 'Cash on Delivery'
                          ? 'border-forest'
                          : 'border-[#b9c2b6]'
                      }`}
                    >
                      {form.paymentMethod === 'Cash on Delivery' && (
                        <span className="w-2.5 h-2.5 rounded-full bg-forest" />
                      )}
                    </span>

                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 border border-amber-200/70 flex items-center justify-center shrink-0">
                      <Banknote className="w-5 h-5 stroke-[1.7]" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14.5px] font-semibold text-[#111311]">
                          Cash on Delivery
                        </span>
                        <span className="text-[11.5px] font-medium text-amber-800 tabular-nums">
                          + {formatPrice(codFeeAmount)}
                        </span>
                      </div>
                      <p className="text-xs text-[#646d63] mt-0.5 leading-relaxed">
                        Pay on delivery · {formatPrice(codFeeAmount)} handling fee applies
                      </p>
                    </div>
                  </button>
                )}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 px-4 py-3 rounded-xl bg-[#b94a3e]/10 border border-[#b94a3e]/25 text-[#9c372d] text-xs font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handlePlaceOrder}
                    className="w-full h-12 rounded-full bg-forest hover:bg-forest-light text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                  >
                    <Lock className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Processing...'
                        : form.paymentMethod === 'PhonePe / Net Banking'
                          ? `Pay ${formatPrice(grandTotal)} with PhonePe`
                          : `Place Order — ${formatPrice(grandTotal)}`}
                    </span>
                  </button>
                  <p className="mt-2.5 text-[11px] text-center text-[#747e73]">
                    {form.paymentMethod === 'PhonePe / Net Banking'
                      ? 'Encrypted payment processed securely via PhonePe Payment Gateway.'
                      : 'Confirmed immediately upon placing your order.'}
                  </p>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN — ORDER SUMMARY */}
        <aside className="lg:col-span-5">
          <div className="rounded-[22px] bg-surface-card border border-surface-border p-5 sm:p-7 lg:sticky lg:top-[104px]">
            <h2 className="font-serif text-[28px] leading-none text-[#111311] mb-5">
              Order summary
            </h2>

            <ul className="space-y-3.5 pb-5 border-b border-surface-border max-h-[280px] overflow-y-auto pr-1">
              {cart.items.map((item, idx) => (
                <li key={`${item.product}-${idx}`} className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-xl bg-white p-1.5 flex items-center justify-center shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#111311] truncate">{item.name}</p>
                    <p className="text-xs text-[#6b6e6a]">
                      {item.deviceModel || 'iPhone 16 Pro'}
                      {item.colorName ? ` · ${item.colorName}` : ''} · Qty {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-medium">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            {/* Promo Code */}
            <div className="py-4 border-b border-surface-border">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => {
                    setPromoInput(e.target.value.toUpperCase());
                    if (promoError) setPromoError('');
                  }}
                  placeholder="Promo code (ICON15)"
                  className="flex-1 min-w-0 px-3.5 py-2 rounded-lg bg-white border border-surface-border text-xs font-medium uppercase tracking-wider focus:outline-none focus:border-forest"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  disabled={promoLoading}
                  className="px-4 py-2 rounded-lg bg-[#111311] hover:bg-forest text-white text-xs font-medium transition-colors shrink-0 disabled:opacity-60"
                >
                  {promoLoading ? '...' : 'Apply'}
                </button>
              </div>
              {promoError && (
                <p
                  role="alert"
                  className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-[#b94a3e]"
                >
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{promoError}</span>
                </p>
              )}
              {appliedPromo && (
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-forest font-medium">
                  <span>
                    {appliedPromo.code} (
                    {appliedPromo.discountType === 'percent'
                      ? `${appliedPromo.discountValue}% off`
                      : `₹${appliedPromo.discountValue} off`}
                    ) applied
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedPromo(null);
                      setPromoInput('');
                    }}
                    className="underline text-[#6b6e6a] hover:text-badge-sale"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            <div className="py-4 space-y-2.5 text-sm border-b border-surface-border">
              <div className="flex justify-between">
                <span className="text-[#6b6e6a]">Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-forest font-medium">
                  <span>Discount ({appliedPromo.code})</span>
                  <span>−{formatPrice(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#6b6e6a]">Shipping</span>
                <span>{shippingAmount === 0 ? 'Free' : formatPrice(shippingAmount)}</span>
              </div>
              {activeCodFee > 0 && (
                <div className="flex justify-between text-amber-800 font-medium">
                  <span>COD Handling Fee</span>
                  <span>+{formatPrice(activeCodFee)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#6b6e6a]">Taxes (GST)</span>
                <span className="text-[#4b5a4e]">Included</span>
              </div>
            </div>

            <div className="flex justify-between items-baseline pt-4 pb-1">
              <span className="font-semibold text-[#111311]">Total Payable</span>
              <span className="text-2xl font-semibold text-forest">
                {formatPrice(grandTotal)}
              </span>
            </div>

            {form.paymentMethod === 'Cash on Delivery' && (
              <p className="mt-2.5 text-[11px] text-[#5e5034] bg-[#faf6ee] border border-[#ebe0c9] rounded-xl px-3 py-2">
                Online Payment via PhonePe avoids the {formatPrice(codFeeAmount)} COD handling fee.
              </p>
            )}

            <div className="mt-4 flex items-center justify-center gap-4 text-[11px] text-[#60695f]">
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3 text-forest" />
                SSL Secured
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3 h-3 text-forest" />
                Live Tracking
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* PHONEPE / NET BANKING GATEWAY MODAL (Sandbox + Production Ready) */}
      {phonepeOrder && (
        <div
          className="fixed inset-0 z-[98] flex items-end sm:items-center justify-center p-0 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="PhonePe Payment Gateway"
        >
          <div className="absolute inset-0 bg-[#0b1a12]/65 backdrop-blur-[3px]" />
          <div className="relative w-full sm:max-w-[420px] bg-white rounded-t-[24px] sm:rounded-[24px] shadow-2xl overflow-hidden animate-modal-in pb-safe sm:pb-0">
            <div className="bg-[#5f259f] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/75 font-semibold">
                  PhonePe Payment Gateway
                </p>
                <p className="text-lg font-bold mt-0.5">
                  {formatPrice(phonepeOrder.order.totalPrice)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handlePhonePeConfirm('cancel')}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                aria-label="Close payment window"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex rounded-full bg-[#f4f1f8] p-1">
                {[
                  { id: 'netbanking', label: 'Net Banking' },
                  { id: 'upi', label: 'PhonePe UPI' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPhonepeTab(tab.id)}
                    className={`flex-1 py-2 rounded-full text-xs font-semibold transition-all ${phonepeTab === tab.id ? 'bg-[#5f259f] text-white' : 'text-[#5b4d6d]'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {phonepeTab === 'netbanking' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  {BANKS.map((bank) => (
                    <button
                      key={bank}
                      type="button"
                      onClick={() => setSelectedBank(bank)}
                      className={`px-3 py-2.5 rounded-xl border text-xs font-medium text-left flex items-center justify-between ${selectedBank === bank
                        ? 'border-[#5f259f] bg-[#5f259f]/5 text-[#5f259f]'
                        : 'border-[#e3e0e8] text-[#3f3a47]'
                        }`}
                    >
                      {bank}
                      {selectedBank === bank && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-[#f8f5fb] border border-[#e7ddf3] p-4 text-center">
                  <p className="text-xs text-[#4b3c5d]">
                    Instant PhonePe UPI request for{' '}
                    <strong className="font-mono">{phonepeOrder.order.shippingAddress.phone}</strong>
                  </p>
                </div>
              )}

              <p className="text-[11px] text-[#75707d] text-center">
                Sandbox preview — connects directly to live PhonePe PG once merchant keys are added in env.
              </p>

              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={phonepeProcessing}
                  onClick={() => handlePhonePeConfirm('cancel')}
                  className="px-5 h-11 rounded-full border border-[#d6d2dd] text-xs font-medium text-[#4a4452]"
                >
                  Pay Later
                </button>
                <button
                  type="button"
                  disabled={phonepeProcessing}
                  onClick={() => handlePhonePeConfirm('success')}
                  className="flex-1 h-11 rounded-full bg-[#5f259f] hover:bg-[#4e1d84] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {phonepeProcessing
                    ? 'Confirming...'
                    : `Confirm Payment ${formatPrice(phonepeOrder.order.totalPrice)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
