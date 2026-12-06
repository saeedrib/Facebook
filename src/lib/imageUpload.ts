export interface CompressImageOptions {
  maxWidth: number;
  maxHeight: number;
  maxLength: number;
  cropSquare?: boolean;
}

export async function compressImageFileToDataUrl(
  file: File,
  options: CompressImageOptions
): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file is not an image.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Failed to load selected image.'));
      el.src = objectUrl;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      throw new Error('Invalid image dimensions.');
    }

    let sx = 0;
    let sy = 0;
    let sWidth = srcW;
    let sHeight = srcH;
    let targetW = options.maxWidth;
    let targetH = options.maxHeight;

    if (options.cropSquare) {
      const side = Math.min(srcW, srcH);
      sx = Math.floor((srcW - side) / 2);
      sy = Math.floor((srcH - side) / 2);
      sWidth = side;
      sHeight = side;
      targetW = options.maxWidth;
      targetH = options.maxWidth;
    } else {
      const ratio = Math.min(options.maxWidth / srcW, options.maxHeight / srcH, 1);
      targetW = Math.max(1, Math.round(srcW * ratio));
      targetH = Math.max(1, Math.round(srcH * ratio));
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas image processing is unavailable.');
    }

    let scale = 1;
    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = Math.max(48, Math.round(targetW * scale));
      canvas.height = Math.max(48, Math.round(targetH * scale));
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.84, 0.72, 0.58, 0.45, 0.34, 0.25]) {
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        if (dataUrl.length <= options.maxLength) {
          return dataUrl;
        }
      }
      scale *= 0.68;
    }

    throw new Error('Compressed image still exceeds size limit.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export async function extractVideoThumbnailDataUrl(
  file: File,
  maxDimension: number = 520,
  maxLength: number = 38000
): Promise<string> {
  if (!file.type.startsWith('video/')) return '';
  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement('video');
  video.muted = true;
  video.playsInline = true;
  video.preload = 'metadata';

  try {
    const captured = await new Promise<string>((resolve) => {
      let settled = false;
      const finish = (val: string) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(val);
      };

      const timer = setTimeout(() => finish(''), 2500);

      video.onerror = () => finish('');
      video.onloadeddata = () => {
        try {
          const targetTime =
            Number.isFinite(video.duration) && video.duration > 0.3
              ? Math.min(0.25, video.duration / 4)
              : 0;
          if (targetTime > 0 && video.currentTime < 0.05) {
            video.currentTime = targetTime;
            return;
          }
          drawFrame();
        } catch {
          finish('');
        }
      };

      video.onseeked = () => {
        drawFrame();
      };

      const drawFrame = () => {
        try {
          const vw = video.videoWidth;
          const vh = video.videoHeight;
          if (!vw || !vh) {
            finish('');
            return;
          }
          const ratio = Math.min(maxDimension / vw, maxDimension / vh, 1);
          const w = Math.max(48, Math.round(vw * ratio));
          const h = Math.max(48, Math.round(vh * ratio));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            finish('');
            return;
          }
          ctx.drawImage(video, 0, 0, w, h);
          for (const quality of [0.76, 0.62, 0.48, 0.34]) {
            const url = canvas.toDataURL('image/jpeg', quality);
            if (url.length <= maxLength) {
              finish(url);
              return;
            }
          }
          finish('');
        } catch {
          finish('');
        }
      };

      video.src = objectUrl;
      video.load();
    });
    return captured;
  } finally {
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

