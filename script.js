function generateQR() {
    const url = document.getElementById('urlInput').value;
    const logoFile = document.getElementById('logoInput').files[0];
    const canvas = document.getElementById('qrCanvas');

    if (!url) {
        alert("Please enter a URL");
        return;
    }

    // 1. Generate the initial QR code onto a temporary, virtual canvas
    // 'H' (High) error correction allows the center image to block data safely
    const tempCanvas = document.createElement('canvas');
    
    QRCode.toCanvas(tempCanvas, url, {
        errorCorrectionLevel: 'H',
        width: 400,
        margin: 2
    }, function (error) {
        if (error) {
            alert("Error generating QR code: " + error);
            return;
        }

        const ctx = canvas.getContext('2d');
        canvas.width = tempCanvas.width;
        canvas.height = tempCanvas.height;

        // Draw the base QR Code onto our main visible canvas
        ctx.drawImage(tempCanvas, 0, 0);

        // 2. If the user provided a logo, handle drawing it in the center
        if (logoFile) {
            const reader = new FileReader();
            
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const qrWidth = canvas.width;
                    const qrHeight = canvas.height;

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
                    const padding = 4; 
                    ctx.fillStyle = "white";
                    ctx.fillRect(
                        centerX - padding / 2, 
                        centerY - padding / 2, 
                        logoWidth + padding, 
                        logoHeight + padding
                    );

                    // 4. Draw the user's logo on top of the white background
                    ctx.drawImage(img, centerX, centerY, logoWidth, logoHeight);
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(logoFile);
        }
    });
}

// Generate a default QR code on page load so the page isn't blank
window.onload = generateQR;
