document.getElementById('convertBtn').addEventListener('click', async () => {
  const input = document.getElementById('fileInput');
  const files = input.files;

  if (!files.length) {
    alert('Please upload at least one PNG file.');
    return;
  }

  const zip = new JSZip();

  for (const file of files) {
    const img = new Image();
    img.src = URL.createObjectURL(file);

    await new Promise(resolve => img.onload = resolve);

    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', 0.9));
    zip.file(file.name.replace('.png', '.webp'), blob);
  }

  const content = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(content);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'converted-webp.zip';
  a.click();
  URL.revokeObjectURL(url);
});
