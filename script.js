// 配置：請替換為您的 Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwXBT58ShJfdVYI0eUmYZP2OP34FkN6bnKFIFeDD9MGTeP80SmFjX2eqjNUdyYjcR9LWQ/exec';

// 頁面導航
function goToPage1() {
    document.getElementById('page1').classList.add('active');
    document.getElementById('page2').classList.remove('active');
    document.getElementById('successPage').classList.remove('active');
}

function goToPage2() {
    // 驗證第一頁表單
    const basicForm = document.getElementById('basicInfoForm');
    if (basicForm.checkValidity()) {
        document.getElementById('page1').classList.remove('active');
        document.getElementById('page2').classList.add('active');
        document.getElementById('successPage').classList.remove('active');
    } else {
        basicForm.reportValidity();
    }
}

// 收集表單數據
function collectFormData() {
    // 第一頁：個人基本資料
    const basicData = {
        name: document.getElementById('name').value.trim(),
        email: document.getElementById('email').value.trim(),
        gender: document.getElementById('gender').value,
        age: document.getElementById('age').value,
        transportation: document.getElementById('transportation').value,
        interest: document.getElementById('interest').value.trim(),
        feedback: document.getElementById('feedback').value.trim() || ''
    };

    // 第二頁：生活習慣問卷（複選）
    const foodCheckboxes = document.querySelectorAll('input[name="food"]:checked');
    const drinkCheckboxes = document.querySelectorAll('input[name="drink"]:checked');
    const stayCheckboxes = document.querySelectorAll('input[name="stay"]:checked');
    const travelCheckboxes = document.querySelectorAll('input[name="travel"]:checked');

    const lifestyleData = {
        food: Array.from(foodCheckboxes).map(cb => cb.value).join(', ') || '',
        drink: Array.from(drinkCheckboxes).map(cb => cb.value).join(', ') || '',
        stay: Array.from(stayCheckboxes).map(cb => cb.value).join(', ') || '',
        travel: Array.from(travelCheckboxes).map(cb => cb.value).join(', ') || '',
        timestamp: new Date().toLocaleString('zh-TW', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        })
    };

    // 合併所有數據
    return {
        ...basicData,
        ...lifestyleData
    };
}

// 驗證複選框至少選擇一個
function validateCheckboxes() {
    const foodChecked = document.querySelectorAll('input[name="food"]:checked').length > 0;
    const drinkChecked = document.querySelectorAll('input[name="drink"]:checked').length > 0;
    const stayChecked = document.querySelectorAll('input[name="stay"]:checked').length > 0;
    const travelChecked = document.querySelectorAll('input[name="travel"]:checked').length > 0;

    if (!foodChecked) {
        alert('請至少選擇一項飲食偏好');
        return false;
    }
    if (!drinkChecked) {
        alert('請至少選擇一項飲品偏好');
        return false;
    }
    if (!stayChecked) {
        alert('請至少選擇一項住宿偏好');
        return false;
    }
    if (!travelChecked) {
        alert('請至少選擇一項旅遊偏好');
        return false;
    }
    return true;
}

// 提交表單數據
async function submitForm(event) {
    event.preventDefault();

    // 驗證第二頁表單
    const lifestyleForm = document.getElementById('lifestyleForm');
    if (!lifestyleForm.checkValidity() || !validateCheckboxes()) {
        lifestyleForm.reportValidity();
        return;
    }

    // 收集數據
    const formData = collectFormData();

    // 檢查 Google Script URL 是否已設置
    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        alert('錯誤：請先設置 Google Apps Script URL！\n請在 script.js 文件中將 GOOGLE_SCRIPT_URL 替換為您的實際 URL。');
        return;
    }

    // 顯示載入狀態
    const submitButton = event.target.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.classList.add('loading');
    submitButton.textContent = '提交中...';

    try {
        // 使用 fetch API 發送數據
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // 添加這行來避免 CORS 問題
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });

        // 注意：no-cors 模式下無法讀取響應，所以假設成功
        // 顯示成功頁面
        document.getElementById('page2').classList.remove('active');
        document.getElementById('successPage').classList.add('active');

        // 重置表單（5秒後）
        setTimeout(() => {
            document.getElementById('basicInfoForm').reset();
            document.getElementById('lifestyleForm').reset();
            goToPage1();
        }, 5000);

    } catch (error) {
        console.error('提交錯誤:', error);
        alert('提交失敗，請稍後再試。\n錯誤訊息：' + error.message);
        
        // 恢復按鈕狀態
        submitButton.disabled = false;
        submitButton.classList.remove('loading');
        submitButton.textContent = originalText;
    }
}

// 表單提交事件監聽
document.addEventListener('DOMContentLoaded', function() {
    const lifestyleForm = document.getElementById('lifestyleForm');
    lifestyleForm.addEventListener('submit', submitForm);

    // 為複選框添加視覺反饋
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            // 視覺反饋已在 CSS 中處理
        });
    });
});

