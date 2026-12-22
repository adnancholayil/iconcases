export function parseVideoEmbed(rawUrl, options = {}) {
  const { autoplay = true, muted = false, loop = true } = options;
  const url = String(rawUrl || '').trim();
  if (!url) return { kind: 'link', src: '', isPortrait: false };

  // Direct MP4 / WebM / MOV / OGG stream (true muted autoplay+loop + click for sound)
  if (/\.(mp4|webm|mov|ogg|ogv)(\?.*)?$/i.test(url)) {
    return {
      kind: 'native',
      src: url,
      platform: 'Video',
      isPortrait: false,
    };
  }

  // YouTube (watch, youtu.be, shorts, embed)
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch && ytMatch[1]) {
    const id = ytMatch[1];
    const isShort = /\/shorts\//i.test(url);
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      mute: muted ? '1' : '0',
      loop: loop ? '1' : '0',
      playlist: id,
      controls: muted ? '0' : '1',
      playsinline: '1',
      modestbranding: '1',
      rel: '0',
    });
    return {
      kind: 'iframe',
      src: `https://www.youtube.com/embed/${id}?${params.toString()}`,
      thumbnail: `https://img.youtube.com/vi/${id}/hqdefault.jpg`,
      platform: 'YouTube',
      isPortrait: isShort,
    };
  }

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    const id = vimeoMatch[1];
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      muted: muted ? '1' : '0',
      loop: loop ? '1' : '0',
      background: muted ? '1' : '0',
    });
    return {
      kind: 'iframe',
      src: `https://player.vimeo.com/video/${id}?${params.toString()}`,
      platform: 'Vimeo',
      isPortrait: false,
    };
  }

  // Instagram Reel / Post / TV embed
  const igMatch = url.match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
  if (igMatch && igMatch[1]) {
    const id = igMatch[1];
    return {
      kind: 'instagram',
      src: `https://www.instagram.com/reel/${id}/embed/`,
      platform: 'Instagram',
      isPortrait: true,
    };
  }

  // Instagram share shortlink (if not yet resolved server-side)
  if (/instagram\.com\/share\//i.test(url)) {
    return {
      kind: 'link',
      src: url,
      platform: 'Instagram',
      isPortrait: true,
    };
  }

  return { kind: 'link', src: url, isPortrait: false };
}
