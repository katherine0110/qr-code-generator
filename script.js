function generateQR() {
    const url = document.getElementById('urlInput').value;
    const logoFile = document.getElementById('logoInput').files[0];
    const canvas = document.getElementById('qrCanvas');

    // Retrieve live configuration values
    const logoSizePercent = parseFloat(document.getElementById('logoSizeInput').value) / 100;
    const padding = parseInt(document.getElementById('paddingInput').value, 10);

    // Update real-time label texts next to sliders
    document.getElementById('sizeValue').textContent = Math.round(logoSizePercent * 100);
    document.getElementById('paddingValue').textContent = padding;

    if (!url) {
        alert("Please enter a URL");
        return;
    }

    // 1. Generate QR code at high-res target 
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

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw the base high-res QR Code
        ctx.drawImage(tempCanvas, 0, 0);

        // 2. Handle drawing the logo with structural dynamic changes
        if (logoFile) {
            const reader = new FileReader();
            
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const qrWidth = canvas.width;
                    const qrHeight = canvas.height;

                    // Dynamically size based on the user's scale configuration input
                    const maxLogoSize = qrWidth * logoSizePercent;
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

                    // 3. Draw the solid white background blockout using dynamic user padding
                    ctx.fillStyle = "white";
                    ctx.fillRect(
                        centerX - padding / 2, 
                        centerY - padding / 2, 
                        logoWidth + padding, 
                        logoHeight + padding
                    );

                    // 4. Draw the logo
                    ctx.drawImage(img, centerX, centerY, logoWidth, logoHeight);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(logoFile);
        }
    });
}

// Copy the high-res canvas image data to clipboard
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
            
            showToast("High-resolution QR Code copied!");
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

// Setup background automated event handlers to re-render changes on input updates
window.onload = function() {
    generateQR();
    
    // Add dynamic interactive listeners to update canvas layout settings smoothly
    document.getElementById('logoSizeInput').addEventListener('input', generateQR);
    document.getElementById('paddingInput').addEventListener('input', generateQR);
    document.getElementById('urlInput').addEventListener('input', generateQR);
    document.getElementById('logoInput').addEventListener('change', generateQR);
};