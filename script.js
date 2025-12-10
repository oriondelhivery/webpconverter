function getExtension(name) {
  const match = name.match(/\.([^.]+)$/);
  return match ? match[1].toLowerCase() : "";
}

function stripExtension(name) {
  return name.replace(/\.[^/.]+$/, "");
}

document.getElementById("convertBtn").addEventListener("click", async () => {
  const input = document.getElementById("fileInput");
  const files = Array.from(input.files || []);
  const statusEl = document.getElementById("status");

  if (!files.length) {
    alert("Please upload at least one image file.");
    return;
  }

  const supportedExtensions = ["png", "jpg", "jpeg", "webp", "gif", "svg"];
  const unsupported = [];
  const toProcess = [];

  for (const file of files) {
    const ext = getExtension(file.name);
    if (supportedExtensions.includes(ext)) {
      toProcess.push(file);
    } else {
      unsupported.push(file.name);
    }
  }

  if (!toProcess.length) {
    statusEl.textContent =
      "No supported files found. Supported: PNG, JPG, JPEG, GIF, WEBP, SVG.";
    return;
  }

  const button = document.getElementById("convertBtn");
  button.disabled = true;
  statusEl.textContent = "Converting images to WebP. Please wait...";

  const zip = new JSZip();

  for (let i = 0; i < toProcess.length; i++) {
    const file = toProcess[i];
    statusEl.textContent = `Converting ${i + 1} of ${toProcess.length}: ${file.name}`;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = URL.createObjectURL(file);

    await new Promise((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("Failed to load image: " + file.name));
    }).catch((err) => {
      console.error(err);
      return;
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.9)
    );

    if (!blob) {
      console.warn("Failed to create WebP blob for", file.name);
      continue;
    }

    const baseName = stripExtension(file.name) || "image";
    const outName = baseName + ".webp";
    zip.file(outName, blob);
  }

  statusEl.textContent = "Preparing ZIP file...";

  const content = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(content);
  const a = document.createElement("a");
  a.href = url;
  a.download = "converted-webp.zip";
  a.click();
  URL.revokeObjectURL(url);

  let message = `Converted ${toProcess.length} file(s) to WebP and downloaded ZIP.`;
  if (unsupported.length) {
    message +=
      "\n\nThese formats are not supported in-browser and were skipped (export them as PNG/JPG/SVG first):\n" +
      unsupported.join("\n");
  }
  statusEl.textContent = message;

  button.disabled = false;
});
