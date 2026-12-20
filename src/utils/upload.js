// Photos are shrunk in the browser before upload. Phone photos are often 5-12 MB,
// which the upload server and Vercel limits reject. Longest side 1920px, JPEG.
const MAX_SIDE = 1920;
const TARGET_BYTES = 1.5 * 1024 * 1024; // aim well under any proxy limit
const SKIP_BELOW_BYTES = 700 * 1024; // already small: upload as is

const loadBitmap = async (file) => {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file);
    } catch (_) { /* fall through to <img> */ }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = (e) => { URL.revokeObjectURL(url); reject(e); };
    img.src = url;
  });
};

const toBlob = (canvas, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));

export const shrinkImage = async (file) => {
  try {
    if (!file || !/^image\/(jpeg|png|webp)$/i.test(file.type)) return file; // gif/heic/etc. untouched
    if (file.size <= SKIP_BELOW_BYTES && file.type === 'image/jpeg') return file;

    const bmp = await loadBitmap(file);
    const w = bmp.width || bmp.naturalWidth;
    const h = bmp.height || bmp.naturalHeight;
    if (!w || !h) return file;
    const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff'; // PNG transparency -> white, JPEG has no alpha
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    if (bmp.close) bmp.close();

    let quality = 0.85;
    let blob = await toBlob(canvas, quality);
    while (blob && blob.size > TARGET_BYTES && quality > 0.5) {
      quality -= 0.1;
      blob = await toBlob(canvas, quality);
    }
    if (!blob || blob.size >= file.size) return file; // never make it bigger
    const name = (file.name || 'photo').replace(/\.[^.]+$/, '') + '.jpg';
    return new File([blob], name, { type: 'image/jpeg', lastModified: Date.now() });
  } catch (_) {
    return file; // if anything goes wrong, upload the original
  }
};

export const uploadImage = async (file) => {
  try {
    const prepared = await shrinkImage(file);
    const formData = new FormData();
    formData.append('file', prepared);

    const response = await fetch('https://cdn.dealsoffmarket.com/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await response.json();

    if (response.ok && data.data) {
      return typeof data.data === 'string'
        ? data.data.replace(/^http:\/\//i, 'https://')
        : data.data;
    }
    throw new Error(data.message || 'Image upload failed.');
  } catch (error) {
    console.log('Error uploading image:', error);
    return null;
  }
};
