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
