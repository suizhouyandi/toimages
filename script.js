// 全局变量
let uploadedImage = null;
let canvas = document.getElementById('previewCanvas');
let ctx = canvas.getContext('2d');

// 初始化
function init() {
    const imageUpload = document.getElementById('imageUpload');
    const generateBtn = document.getElementById('generateBtn');
    const saveBtn = document.getElementById('saveBtn');
    const uploadText = document.getElementById('uploadText');
    const noPreview = document.getElementById('noPreview');
    
    // 初始化预览区域
    canvas.style.display = 'none';
    noPreview.style.display = 'block';
    
    // 图片上传事件
    imageUpload.addEventListener('change', handleFileUpload);
    
    // 生成图片事件
    generateBtn.addEventListener('click', generateImage);
    
    // 保存图片事件
    saveBtn.addEventListener('click', saveImage);
    
    // 实时预览事件
    const inputs = document.querySelectorAll('#subtitleText, #subHeight, #subSize, #fColor, #oColor, #oWidth, #fFamily, #fWeight, #bgOpacity');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            if (uploadedImage) {
                requestAnimationFrame(generatePreview);
            }
        });
    });
}

// 处理文件上传
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // 验证文件
    if (!validateFile(file)) return;
    
    // 读取图片
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            uploadedImage = img;
            document.getElementById('uploadText').textContent = file.name;
            
            // 显示canvas并隐藏提示信息
            canvas.style.display = 'block';
            document.getElementById('noPreview').style.display = 'none';
            
            generatePreview();
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// 验证文件
function validateFile(file) {
    // 验证格式
    const validTypes = ['image/jpeg', 'image/png'];
    if (!validTypes.includes(file.type)) {
        alert('不支持该图片格式，请选择JPG、PNG格式');
        return false;
    }
    
    // 验证大小
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
        alert('图片大小超过限制，请选择5MB以下的图片');
        return false;
    }
    
    return true;
}

// 生成预览
function generatePreview() {
    if (!uploadedImage) return;
    
    // 获取参数
    const subHeight = parseInt(document.getElementById('subHeight').value);
    const subSize = parseInt(document.getElementById('subSize').value);
    const fColor = document.getElementById('fColor').value;
    const oColor = document.getElementById('oColor').value;
    const oWidth = parseInt(document.getElementById('oWidth').value);
    const fFamily = document.getElementById('fFamily').value;
    const fWeight = document.getElementById('fWeight').value;
    const bgOpacity = parseFloat(document.getElementById('bgOpacity').value);
    const subtitleText = document.getElementById('subtitleText').value;
    const subtitles = subtitleText.split('\n').filter(line => line.trim() !== '');
    
    // 行间距设置为2px
    const lineSpacing = 2;
    
    // 计算画布尺寸，包含行间距
    const width = uploadedImage.width;
    const height = uploadedImage.height;
    const totalHeight = height + subtitles.length * subHeight + Math.max(0, subtitles.length - 1) * lineSpacing;
    
    // 设置画布尺寸
    canvas.width = width;
    canvas.height = totalHeight;
    
    // 渲染图片和字幕
    renderImageWithSubtitles(ctx, width, height, subHeight, subSize, fColor, oColor, oWidth, fFamily, fWeight, bgOpacity, lineSpacing, subtitles);
}

// 渲染图片和字幕（核心功能）
function renderImageWithSubtitles(ctx, width, height, subHeight, subSize, fColor, oColor, oWidth, fFamily, fWeight, bgOpacity, lineSpacing, subtitles) {
    // 绘制原图
    ctx.drawImage(uploadedImage, 0, 0, width, height);
    
    // 如果没有字幕，直接返回
    if (subtitles.length === 0) return;
    
    // 计算背景源区域（原图底部subHeight高度的区域）
    const sourceHeight = subHeight;
    const sourceY = uploadedImage.height - sourceHeight;
    
    // 绘制所有字幕行
    subtitles.forEach((text, index) => {
        // 计算当前行的Y坐标，考虑行间距
        const lineY = height + index * (subHeight + lineSpacing);
        
        // 绘制背景（从原图底部复制）
        ctx.drawImage(
            uploadedImage,               // 原图
            0, sourceY,                  // 源区域X, Y
            uploadedImage.width, sourceHeight, // 源区域宽度, 高度
            0, lineY,                    // 目标区域X, Y
            width, subHeight             // 目标区域宽度, 高度
        );
        
        // 在复制的背景上添加半透明效果
        ctx.fillStyle = `rgba(0, 0, 0, ${bgOpacity})`;
        ctx.fillRect(0, lineY, width, subHeight);
        
        // 设置文字样式
        ctx.font = `${fWeight} ${subSize}px ${fFamily}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 绘制文字描边
        ctx.strokeStyle = oColor;
        ctx.lineWidth = oWidth;
        ctx.strokeText(text, width / 2, lineY + subHeight / 2);
        
        // 绘制文字填充
        ctx.fillStyle = fColor;
        ctx.fillText(text, width / 2, lineY + subHeight / 2);
    });
}

// 生成图片
function generateImage() {
    if (!uploadedImage) {
        alert('请先上传图片');
        return;
    }
    
    generatePreview();
    alert('图片生成完成！');
}

// 保存图片
function saveImage() {
    if (!uploadedImage || canvas.width === 0) {
        alert('请先生成图片');
        return;
    }
    
    canvas.toBlob(function(blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'generated_image.png';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 'image/png');
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
