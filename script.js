function generateQR() {
    const url = document.getElementById('urlInput').value;
    const logoFile = document.getElementById('logoInput').files[0];
    const canvas = document.getElementById('qrCanvas');

    if (!url) {
        alert("Please enter a URL");
        return;
    }

    // 1. Generate QR code at 3x higher scale (1200px) for crispness
    const tempCanvas = document.createElement('canvas');
    
    QRCode.toCanvas(tempCanvas, url, {
        errorCorrectionLevel: 'H',
        width: 1200, 
        margin: 2
    }, function (error) {
        if (error) {
            alert("Error generating QR code: " + error);
            return;
        }

        const ctx = canvas.getContext('2d');
        canvas.width = tempCanvas.width;
        canvas.height = tempCanvas.height;

        // Ensure high-quality image scaling engine is active
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw the base high-res QR Code
        ctx.drawImage(tempCanvas, 0, 0);

        // 2. Handle drawing the logo in high resolution
        if (logoFile) {
            const reader = new FileReader();
            
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const qrWidth = canvas.width;
                    const qrHeight = canvas.height;

                    // Logo gets 25% of 1200px = 300px space (plenty of room for details!)
                    const maxLogoSize = qrWidth * 0.25;
                    let logoWidth = img.width;
                    let logoHeight = img.height;

                    if (logoWidth > logoHeight) {
                        if (logoWidth > maxLogoSize) {
                            logoHeight *= maxLogoSize / logoWidth;
                            logoWidth = maxLogoSize;
                        }
                    } else {
                        if (logoHeight > maxLogoSize) {
                            logoWidth *= maxLogoSize / logoHeight;
                            logoHeight = maxLogoSize;
                        }
                    }

                    // Calculate center positions
                    const centerX = (qrWidth - logoWidth) / 2;
                    const centerY = (qrHeight - logoHeight) / 2;

                    // 3. Draw the solid white background blockout
                    const padding = 4; // Scaled up padding for higher resolution
                    ctx.fillStyle = "white";
                    ctx.fillRect(
                        centerX - padding / 2, 
                        centerY - padding / 2, 
                        logoWidth + padding, 
                        logoHeight + padding
                    );

                    // 4. Draw the logo using the canvas's high-quality scaling
                    ctx.drawImage(img, centerX, centerY, logoWidth, logoHeight);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(logoFile);
        }
    });
}

// Copy the canvas directly to the clipboard as a high-res PNG blob
async function copyQR() {
    const canvas = document.getElementById('qrCanvas');
    
    try {
        canvas.toBlob(async (blob) => {
            if (!blob) {
                showToast("Failed to process image data.");
                return;
            }
            
            const item = new ClipboardItem({ "image/png": blob });
            await navigator.clipboard.write([item]);
            
            showToast("QR Code copied");
        }, "image/png");
        
    } catch (err) {
        console.error("Error copying image: ", err);
        showToast("Error copying image. Your browser might require explicit permissions.");
    }
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.style.display = 'block';
    setTimeout(() => {
        toast.style.display = 'none';
    }, 2500);
}

window.onload = generateQR;