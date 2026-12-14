const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const MAX_STORED_BYTES = 700 * 1024;
const MAX_EDGE = 1400;

export async function prepareProductPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Выберите файл изображения.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Файл больше 8 МБ. Выберите фотографию меньшего размера.');
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('Не удалось прочитать изображение. Выберите другой файл.');
  }

  try {
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Браузер не смог обработать изображение.');

    context.fillStyle = '#f7f4ed';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    const prefix = 'data:image/jpeg;base64,';
    // Пробуем несколько уровней качества, чтобы фото поместилось в ограниченное хранилище браузера.
    for (const quality of [0.82, 0.72, 0.62]) {
      const dataUrl = canvas.toDataURL('image/jpeg', quality);
      const storedBytes = Math.ceil((dataUrl.length - prefix.length) * 0.75);
      if (dataUrl.startsWith(prefix) && storedBytes <= MAX_STORED_BYTES) return dataUrl;
    }
    throw new Error('Фото остаётся слишком большим после сжатия. Выберите изображение попроще.');
  } finally {
    bitmap.close();
  }
}
