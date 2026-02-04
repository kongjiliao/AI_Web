// 仪表板脚本 - 机器人监控系统——寂

// 卡片数据定义（与cards.html保持一致）
const cardDefinitions = {
    'imu-card': {
        title: 'IMU惯性测量单元',
        icon: '📡',
        size: 'medium',
        content: `
            <div class="grid-2x2">
                <div class="data-card">
                    <h3>俯仰角度 (Pitch)</h3>
                    <div class="value" id="LQR_angle">--</div>
                    <div class="unit">度 (°)</div>
                </div>
                <div class="data-card">
                    <h3>横滚角度 (Roll)</h3>
                    <div class="value" id="roll_angle">--</div>
                    <div class="unit">度 (°)</div>
                </div>
                <div class="data-card">
                    <h3>俯仰角速度</h3>
                    <div class="value" id="LQR_gyro">--</div>
                    <div class="unit">度/秒 (°/s)</div>
                </div>
                <div class="data-card">
                    <h3>偏航角速度 (Yaw)</h3>
                    <div class="value" id="YAW_gyro">--</div>
                    <div class="unit">度/秒 (°/s)</div>
                </div>
                <div class="data-card full-width">
                    <h3>Z轴加速度</h3>
                    <div class="value" id="z_accel">--</div>
                    <div class="unit">g</div>
                    <div class="bar">
                        <div class="bar-fill" id="z_accel_bar" style="width: 0%"></div>
                    </div>
                </div>
            </div>
        `
    },
    'motor-card': {
        title: '电机数据',
        icon: '⚙️',
        size: 'large',
        content: `
            <div class="grid-2x2">
                <div class="data-card">
                    <h3>电机1 轴角度</h3>
                    <div class="value" id="motor1_angle">--</div>
                    <div class="unit">弧度 (rad)</div>
                </div>
                <div class="data-card">
                    <h3>电机2 轴角度</h3>
                    <div class="value" id="motor2_angle">--</div>
                    <div class="unit">弧度 (rad)</div>
                </div>
                <div class="data-card">
                    <h3>电机1 角速度</h3>
                    <div class="value" id="motor1_velocity">--</div>
                    <div class="unit">弧度/秒 (rad/s)</div>
                </div>
                <div class="data-card">
                    <h3>电机2 角速度</h3>
                    <div class="value" id="motor2_velocity">--</div>
                    <div class="unit">弧度/秒 (rad/s)</div>
                </div>
                <div class="data-card">
                    <h3>平均位移量</h3>
                    <div class="value" id="LQR_distance">--</div>
                    <div class="unit">弧度 (rad)</div>
                </div>
                <div class="data-card">
                    <h3>平均速度</h3>
                    <div class="value" id="LQR_speed">--</div>
                    <div class="unit">弧度/秒 (rad/s)</div>
                </div>
                <div class="data-card full-width">
                    <h3>速度变化率</h3>
                    <div class="value" id="robot_speed_diff">--</div>
                    <div class="unit">rad/s</div>
                    <div class="status-badge" id="wheel_status">--</div>
                </div>
            </div>
        `
    },
    'power-card': {
        title: '电源数据',
        icon: '🔋',
        size: 'small',
        content: `
            <div class="grid-2x2">
                <div class="data-card full-width">
                    <h3>电池电压</h3>
                    <div class="value large" id="battery">--</div>
                    <div class="unit">伏特 (V)</div>
                    <div class="bar">
                        <div class="bar-fill battery" id="battery_bar" style="width: 0%"></div>
                    </div>
                    <div class="status-badge" id="battery_status">--</div>
                </div>
            </div>
        `
    },
    'pid-card': {
        title: 'PID模拟调节',
        icon: '📈',
        size: 'large',
        content: `
            <div class="pid-controls">
                <div class="pid-params">
                    <div class="pid-param">
                        <h3>目标俯仰角</h3>
                        <div class="slider-container">
                            <input type="range" id="targetAngle" min="-30" max="30" step="0.1" value="0" class="slider">
                            <div class="slider-value">
                                <span id="targetAngleValue">0.0°</span>
                            </div>
                        </div>
                    </div>
                    <div class="pid-param">
                        <h3>比例系数 Kp</h3>
                        <div class="slider-container">
                            <input type="range" id="Kp" min="0" max="10" step="0.01" value="1.0" class="slider">
                            <div class="slider-value">
                                <span id="KpValue">1.00</span>
                            </div>
                        </div>
                    </div>
                    <div class="pid-param">
                        <h3>积分系数 Ki</h3>
                        <div class="slider-container">
                            <input type="range" id="Ki" min="0" max="5" step="0.001" value="0.0" class="slider">
                            <div class="slider-value">
                                <span id="KiValue">0.000</span>
                            </div>
                        </div>
                    </div>
                    <div class="pid-param">
                        <h3>微分系数 Kd</h3>
                        <div class="slider-container">
                            <input type="range" id="Kd" min="0" max="2" step="0.001" value="0.0" class="slider">
                            <div class="slider-value">
                                <span id="KdValue">0.000</span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div class="pid-status">
                    <div class="data-card">
                        <h3>当前俯仰角</h3>
                        <div class="value" id="pidCurrentAngle">0.00</div>
                        <div class="unit">度 (°)</div>
                    </div>
                    <div class="data-card">
                        <h3>PID 输出</h3>
                        <div class="value" id="pidOutput">0.00</div>
                        <div class="unit">控制量</div>
                    </div>
                    <div class="data-card">
                        <h3>误差</h3>
                        <div class="value" id="pidError">0.00</div>
                        <div class="unit">度 (°)</div>
                    </div>
                </div>
                
                <div class="chart-container">
                    <canvas id="pidChart" width="800" height="200"></canvas>
                </div>
                
                <div class="pid-buttons">
                    <button id="pidStart" class="btn btn-start">开始模拟</button>
                    <button id="pidReset" class="btn btn-reset">重置</button>
                </div>
            </div>
        `
    },
    'control-card': {
        title: '控制数据',
        icon: '🎮',
        size: 'medium',
        content: `
            <div class="grid-2x2">
                <div class="data-card">
                    <h3>LQR 控制输出</h3>
                    <div class="value" id="LQR_u">--</div>
                    <div class="unit">控制量</div>
                    <div class="bar">
                        <div class="bar-fill" id="LQR_u_bar" style="width: 0%"></div>
                    </div>
                </div>
                <div class="data-card">
                    <h3>偏航输出</h3>
                    <div class="value" id="YAW_output">--</div>
                    <div class="unit">控制量</div>
                </div>
                <div class="data-card">
                    <h3>角度控制</h3>
                    <div class="value" id="angle_control">--</div>
                    <div class="unit">控制量</div>
                </div>
                <div class="data-card">
                    <h3>角速度控制</h3>
                    <div class="value" id="gyro_control">--</div>
                    <div class="unit">控制量</div>
                </div>
                <div class="data-card">
                    <h3>位移控制</h3>
                    <div class="value" id="distance_control">--</div>
                    <div class="unit">控制量</div>
                </div>
                <div class="data-card">
                    <h3>速度控制</h3>
                    <div class="value" id="speed_control">--</div>
                    <div class="unit">控制量</div>
                </div>
            </div>
        `
    },
    'servo-card': {
        title: '舵机数据',
        icon: '🦾',
        size: 'medium',
        content: `
            <div class="grid-2x2">
                <div class="data-card">
                    <h3>舵机1 位置</h3>
                    <div class="value" id="servo1_pos">--</div>
                    <div class="unit">微秒 (μs)</div>
                </div>
                <div class="data-card">
                    <h3>舵机2 位置</h3>
                    <div class="value" id="servo2_pos">--</div>
                    <div class="unit">微秒 (μs)</div>
                </div>
                <div class="data-card">
                    <h3>机器人高度</h3>
                    <div class="value" id="wrobot_height">--</div>
                    <div class="unit">毫米 (mm)</div>
                </div>
                <div class="data-card">
                    <h3>腿部补偿</h3>
                    <div class="value" id="leg_position_add">--</div>
                    <div class="unit">毫米 (mm)</div>
                </div>
                <div class="data-card">
                    <h3>左腿高度</h3>
                    <div class="value" id="left_height">--</div>
                    <div class="unit">毫米 (mm)</div>
                </div>
                <div class="data-card">
                    <h3>右腿高度</h3>
                    <div class="value" id="right_height">--</div>
                    <div class="unit">毫米 (mm)</div>
                </div>
            </div>
        `
    },
    'controller-card': {
        title: '控制器输入',
        icon: '🎯',
        size: 'medium',
        content: `
            <div class="grid-2x2">
                <div class="data-card">
                    <h3>左摇杆 水平</h3>
                    <div class="value" id="joyLHori">--</div>
                    <div class="unit">数值</div>
                </div>
                <div class="data-card">
                    <h3>左摇杆 垂直</h3>
                    <div class="value" id="joyLVert">--</div>
                    <div class="unit">数值</div>
                </div>
                <div class="data-card">
                    <h3>右摇杆 水平</h3>
                    <div class="value" id="joyRHori">--</div>
                    <div class="unit">数值</div>
                </div>
                <div class="data-card">
                    <h3>右摇杆 垂直</h3>
                    <div class="value" id="joyRVert">--</div>
                    <div class="unit">数值</div>
                </div>
                <div class="data-card">
                    <h3>左扳机</h3>
                    <div class="value" id="trigLT">--</div>
                    <div class="unit">数值</div>
                </div>
                <div class="data-card">
                    <h3>右扳机</h3>
                    <div class="value" id="trigRT">--</div>
                    <div class="unit">数值</div>
                </div>
            </div>
        `
    },
    'status-card': {
        title: '系统状态',
        icon: '📊',
        size: 'large',
        content: `
            <div class="grid-2x2">
                <div class="data-card">
                    <h3>机器人使能</h3>
                    <div class="value" id="robot_enabled">--</div>
                    <div class="unit">状态</div>
                </div>
                <div class="data-card">
                    <h3>坐下状态</h3>
                    <div class="value" id="sitting_down">--</div>
                    <div class="unit">状态</div>
                </div>
                <div class="data-card">
                    <h3>跳跃标志</h3>
                    <div class="value" id="jump_flag">--</div>
                    <div class="unit">状态</div>
                </div>
                <div class="data-card">
                    <h3>障碍模式</h3>
                    <div class="value" id="obstacle_mode">--</div>
                    <div class="unit">状态</div>
                </div>
                <div class="data-card">
                    <h3>超级平衡模式</h3>
                    <div class="value" id="super_balance_mode">--</div>
                    <div class="unit">状态</div>
                </div>
                <div class="data-card">
                    <h3>龙头模式</h3>
                    <div class="value" id="dragon_head_mode">--</div>
                    <div class="unit">状态</div>
                </div>
                <div class="data-card">
                    <h3>障碍级别</h3>
                    <div class="value" id="obstacle_level">--</div>
                    <div class="unit">级别</div>
                </div>
                <div class="data-card">
                    <h3>执行动作中</h3>
                    <div class="value" id="isExecutingAction">--</div>
                    <div class="unit">状态</div>
                </div>
            </div>
        `
    },
    'time-card': {
        title: '时间数据',
        icon: '⏱️',
        size: 'small',
        content: `
            <div class="grid-2x2">
                <div class="data-card full-width">
                    <h3>系统运行时间</h3>
                    <div class="value large" id="uptime">--</div>
                    <div class="unit">秒 (s)</div>
                </div>
                <div class="data-card full-width">
                    <h3>数据更新频率</h3>
                    <div class="value large" id="update_rate">--</div>
                    <div class="unit">赫兹 (Hz)</div>
                </div>
            </div>
        `
    }
};

// 当前仪表板卡片
let dashboardCards = [];
let editMode = false;

// 卡片展示相关变量
let currentGalleryFilter = 'all';
let gallerySearchTerm = '';

// 从localStorage加载仪表板配置
function loadDashboard() {
    const savedDashboard = localStorage.getItem('dashboardLayout');
    if (savedDashboard) {
        try {
            dashboardCards = JSON.parse(savedDashboard);
        } catch (e) {
            console.error('解析仪表板布局失败:', e);
            dashboardCards = [];
        }
    } else {
        // 如果没有保存的布局，从添加的卡片加载
        const savedCards = localStorage.getItem('dashboardCards');
        if (savedCards) {
            try {
                const cardIds = JSON.parse(savedCards);
                dashboardCards = cardIds.map(cardId => ({
                    id: cardId,
                    position: { x: 0, y: 0 },
                    size: cardDefinitions[cardId]?.size || 'medium'
                }));
                // 保存新的布局格式供以后使用
                saveDashboard();
            } catch (e) {
                console.error('解析卡片列表失败:', e);
                dashboardCards = [];
            }
        } else {
            dashboardCards = [];
        }
    }
    
    renderDashboard();
    updateEmptyState();
}

// 保存仪表板布局
function saveDashboard() {
    localStorage.setItem('dashboardLayout', JSON.stringify(dashboardCards));
    
    // 同步更新dashboardCards以保持与卡片库同步
    const addedCardIds = dashboardCards.map(card => card.id);
    localStorage.setItem('dashboardCards', JSON.stringify(addedCardIds));
    
    showNotification('仪表板布局已保存');
}

// 渲染仪表板
function renderDashboard() {
    const grid = document.getElementById('cardsGrid');
    grid.innerHTML = '';
    
    dashboardCards.forEach((card, index) => {
        const cardDef = cardDefinitions[card.id];
        if (!cardDef) return;
        
        const cardElement = document.createElement('div');
        cardElement.className = `dashboard-card card-${card.size || cardDef.size}`;
        cardElement.dataset.index = index;
        
        cardElement.innerHTML = `
            <div class="card-header" draggable="true">
                <div class="card-title">
                    <span class="card-icon">${cardDef.icon}</span>
                    ${cardDef.title}
                </div>
                <div class="card-actions">
                    <button class="card-btn" onclick="toggleCard(${index})">−</button>
                    <button class="card-btn" onclick="moveCardUp(${index})">↑</button>
                    <button class="card-btn" onclick="moveCardDown(${index})">↓</button>
                    <button class="card-btn" onclick="removeCard(${index})">×</button>
                </div>
            </div>
            <div class="card-content">
                ${cardDef.content}
            </div>
            ${editMode ? '<div class="card-resize-handle" onmousedown="startResize(event, ' + index + ')"></div>' : ''}
        `;
        
        grid.appendChild(cardElement);
    });
    
    document.getElementById('cardCount').textContent = dashboardCards.length;
    
    // 如果是第一次加载，初始化PID图表
    if (window.pidSimulation && !window.pidChartInitialized) {
        setTimeout(() => {
            if (document.getElementById('pidChart')) {
                window.pidSimulation.initChart();
                window.pidChartInitialized = true;
            }
        }, 100);
    }
}

// 更新空状态显示
function updateEmptyState() {
    const emptyDashboard = document.getElementById('emptyDashboard');
    if (dashboardCards.length === 0) {
        emptyDashboard.style.display = 'block';
    } else {
        emptyDashboard.style.display = 'none';
    }
}

// 添加示例卡片
function addSampleCards() {
    if (dashboardCards.length === 0) {
        dashboardCards = [
            { id: 'imu-card', size: 'medium' },
            { id: 'power-card', size: 'small' },
            { id: 'pid-card', size: 'large' }
        ];
        renderDashboard();
        updateEmptyState();
        showNotification('示例卡片已添加');
    }
}

// 清空仪表板
function clearDashboard() {
    if (confirm('确定要清空仪表板吗？这将移除所有卡片。')) {
        dashboardCards = [];
        localStorage.removeItem('dashboardLayout');
        renderDashboard();
        updateEmptyState();
        showNotification('仪表板已清空');
    }
}

// 移除卡片
function removeCard(index) {
    dashboardCards.splice(index, 1);
    renderDashboard();
    updateEmptyState();
    saveDashboard();
}

// 切换卡片折叠（简化版本）
function toggleCard(index) {
    const cardElement = document.querySelector(`.dashboard-card[data-index="${index}"] .card-content`);
    if (cardElement) {
        if (cardElement.style.maxHeight && cardElement.style.maxHeight !== '0px') {
            cardElement.style.maxHeight = '0';
            cardElement.style.overflow = 'hidden';
        } else {
            cardElement.style.maxHeight = '500px';
            cardElement.style.overflow = 'auto';
        }
    }
}

// 移动卡片位置
function moveCardUp(index) {
    if (index > 0) {
        [dashboardCards[index], dashboardCards[index - 1]] = [dashboardCards[index - 1], dashboardCards[index]];
        renderDashboard();
        saveDashboard();
    }
}

function moveCardDown(index) {
    if (index < dashboardCards.length - 1) {
        [dashboardCards[index], dashboardCards[index + 1]] = [dashboardCards[index + 1], dashboardCards[index]];
        renderDashboard();
        saveDashboard();
    }
}

// 拖放功能
function setupDragAndDrop() {
    const grid = document.getElementById('cardsGrid');
    
    // 设置可拖放
    grid.addEventListener('dragstart', function(e) {
        if (e.target.closest('.card-header')) {
            const cardElement = e.target.closest('.dashboard-card');
            if (cardElement) {
                const index = parseInt(cardElement.dataset.index);
                e.dataTransfer.setData('text/plain', index);
                cardElement.style.opacity = '0.5';
            }
        }
    });
    
    grid.addEventListener('dragend', function(e) {
        const cardElement = e.target.closest('.dashboard-card');
        if (cardElement) {
            cardElement.style.opacity = '1';
        }
    });
    
    grid.addEventListener('dragover', function(e) {
        e.preventDefault();
        const cardElement = e.target.closest('.dashboard-card');
        if (cardElement) {
            cardElement.style.borderColor = '#00d9ff';
        }
    });
    
    grid.addEventListener('dragleave', function(e) {
        const cardElement = e.target.closest('.dashboard-card');
        if (cardElement) {
            cardElement.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        }
    });
    
    grid.addEventListener('drop', function(e) {
        e.preventDefault();
        
        const cardElement = e.target.closest('.dashboard-card');
        if (!cardElement) return;
        
        // 重置所有卡片边框
        document.querySelectorAll('.dashboard-card').forEach(card => {
            card.style.borderColor = 'rgba(255, 255, 255, 0.1)';
        });
        
        const draggedIndex = parseInt(e.dataTransfer.getData('text/plain'));
        const targetIndex = parseInt(cardElement.dataset.index);
        
        if (draggedIndex !== targetIndex && !isNaN(draggedIndex) && !isNaN(targetIndex)) {
            // 交换卡片位置
            [dashboardCards[draggedIndex], dashboardCards[targetIndex]] = 
            [dashboardCards[targetIndex], dashboardCards[draggedIndex]];
            
            renderDashboard();
            saveDashboard();
            showNotification('卡片位置已更新');
        }
    });
}

// 启用编辑模式
function enableEditMode() {
    editMode = !editMode;
    renderDashboard();
    showNotification(editMode ? '编辑模式已启用' : '编辑模式已禁用');
}

// 开始调整大小（简化版本）
function startResize(event, index) {
    event.preventDefault();
    event.stopPropagation();
    
    const card = dashboardCards[index];
    const sizes = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(card.size || 'medium');
    const nextIndex = (currentIndex + 1) % sizes.length;
    
    card.size = sizes[nextIndex];
    renderDashboard();
    saveDashboard();
}

// 显示通知
function showNotification(message) {
    // 移除现有的通知
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(90deg, #00ff88, #00d9ff);
        color: #1a1a2e;
        padding: 12px 25px;
        border-radius: 10px;
        font-weight: bold;
        z-index: 1000;
        animation: slideIn 0.3s ease;
    `;
    
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// 添加CSS动画
function addNotificationAnimations() {
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);
}

// 卡片展示相关功能

// 显示卡片展示模态框
function showCardGallery() {
    const modal = document.getElementById('cardGalleryModal');
    modal.style.display = 'flex';
    renderCardGallery();
    document.body.style.overflow = 'hidden';
}

// 隐藏卡片展示模态框
function hideCardGallery() {
    const modal = document.getElementById('cardGalleryModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// 筛选卡片展示
function filterGallery(filterType) {
    currentGalleryFilter = filterType;
    
    // 更新活动按钮
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    renderCardGallery();
}

// 搜索卡片展示
function searchGallery() {
    gallerySearchTerm = document.getElementById('gallerySearch').value.toLowerCase();
    renderCardGallery();
}

// 渲染卡片展示
function renderCardGallery() {
    const grid = document.getElementById('cardGalleryGrid');
    grid.innerHTML = '';
    
    // 获取已添加的卡片ID
    const addedCardIds = dashboardCards.map(card => card.id);
    
    // 筛选卡片
    let filteredCards = Object.entries(cardDefinitions).map(([id, card]) => ({
        id,
        ...card,
        added: addedCardIds.includes(id)
    }));
    
    // 应用筛选器
    if (currentGalleryFilter !== 'all') {
        filteredCards = filteredCards.filter(card => {
            if (currentGalleryFilter === 'small' && card.size === 'small') return true;
            if (currentGalleryFilter === 'medium' && card.size === 'medium') return true;
            if (currentGalleryFilter === 'large' && card.size === 'large') return true;
            if (currentGalleryFilter === 'added' && card.added) return true;
            if (currentGalleryFilter === 'available' && !card.added) return true;
            return false;
        });
    }
    
    // 应用搜索
    if (gallerySearchTerm) {
        filteredCards = filteredCards.filter(card =>
            card.title.toLowerCase().includes(gallerySearchTerm) ||
            card.icon.toLowerCase().includes(gallerySearchTerm) ||
            card.size.toLowerCase().includes(gallerySearchTerm)
        );
    }
    
    // 渲染卡片
    filteredCards.forEach(card => {
        const cardElement = document.createElement('div');
        cardElement.className = 'gallery-card';
        
        // 创建预览内容（简化的卡片内容）
        let previewContent = '';
        if (card.id === 'imu-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #00d9ff;">📡</div><p style="color: #aaa;">IMU数据监控</p></div>';
        } else if (card.id === 'motor-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #00ff88;">⚙️</div><p style="color: #aaa;">电机数据监控</p></div>';
        } else if (card.id === 'power-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #ff6b6b;">🔋</div><p style="color: #aaa;">电源数据监控</p></div>';
        } else if (card.id === 'pid-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #ff55ff;">📈</div><p style="color: #aaa;">PID模拟调节</p></div>';
        } else if (card.id === 'control-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #ffaa00;">🎮</div><p style="color: #aaa;">控制数据监控</p></div>';
        } else if (card.id === 'servo-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #aa55ff;">🦾</div><p style="color: #aaa;">舵机数据监控</p></div>';
        } else if (card.id === 'controller-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #ff55aa;">🎯</div><p style="color: #aaa;">控制器输入监控</p></div>';
        } else if (card.id === 'status-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #55aaff;">📊</div><p style="color: #aaa;">系统状态监控</p></div>';
        } else if (card.id === 'time-card') {
            previewContent = '<div style="text-align: center;"><div style="font-size: 2em; color: #55ffaa;">⏱️</div><p style="color: #aaa;">时间数据监控</p></div>';
        }
        
        const sizeTagClass = card.size === 'small' ? 'size-small' : 
                           card.size === 'medium' ? 'size-medium' : 'size-large';
        const sizeTagText = card.size === 'small' ? '小型' : 
                           card.size === 'medium' ? '中型' : '大型';
        
        cardElement.innerHTML = `
            <div class="gallery-card-header">
                <div class="gallery-card-title">
                    <span class="gallery-card-icon">${card.icon}</span>
                    <span class="gallery-card-name">${card.title}</span>
                    <span class="card-size-tag ${sizeTagClass}">${sizeTagText}</span>
                </div>
                <span class="gallery-card-category">${card.size.toUpperCase()}</span>
            </div>
            <div class="gallery-card-content">
                <div class="gallery-card-preview">
                    ${previewContent}
                </div>
                <div class="gallery-card-info">
                    <div class="info-item">
                        <span class="info-label">卡片尺寸</span>
                        <span class="info-value">${sizeTagText}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">数据项</span>
                        <span class="info-value">${card.size === 'small' ? '1-3个' : 
                                                 card.size === 'medium' ? '4-6个' : '7+个'}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">更新频率</span>
                        <span class="info-value">实时</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">状态</span>
                        <span class="info-value">${card.added ? '已添加' : '可用'}</span>
                    </div>
                </div>
            </div>
            <div class="gallery-card-footer">
                <button class="gallery-card-btn ${card.added ? 'btn-added' : 'btn-add-to-dashboard'}" 
                        onclick="addCardToDashboard('${card.id}')" ${card.added ? 'disabled' : ''}>
                    ${card.added ? '已添加 ✓' : '添加到仪表板'}
                </button>
                <button class="gallery-card-btn btn-preview-card" onclick="previewGalleryCard('${card.id}')">
                    预览详情
                </button>
            </div>
        `;
        
        grid.appendChild(cardElement);
    });
    
    // 更新统计信息
    const totalCards = Object.keys(cardDefinitions).length;
    const addedCount = addedCardIds.length;
    
    document.getElementById('totalCards').textContent = totalCards;
    document.getElementById('addedCards').textContent = addedCount;
    document.getElementById('availableCards').textContent = totalCards - addedCount;
}

// 添加卡片到仪表板
function addCardToDashboard(cardId) {
    if (dashboardCards.some(card => card.id === cardId)) {
        showNotification('该卡片已添加到仪表板');
        return;
    }
    
    const cardDef = cardDefinitions[cardId];
    if (!cardDef) return;
    
    dashboardCards.push({
        id: cardId,
        size: cardDef.size
    });
    
    saveDashboard();
    renderDashboard();
    renderCardGallery();
    updateEmptyState();
    showNotification(`"${cardDef.title}" 已添加到仪表板`);
}

// 预览卡片详情
function previewGalleryCard(cardId) {
    const cardDef = cardDefinitions[cardId];
    if (!cardDef) return;
    
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content card-gallery-modal" style="max-width: 500px;">
            <div class="modal-header">
                <h2>${cardDef.icon} ${cardDef.title}</h2>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">×</button>
            </div>
            <div class="modal-body">
                <div style="margin-bottom: 20px;">
                    <h3 style="color: #00d9ff; margin-bottom: 10px;">卡片详情</h3>
                    <p style="color: #aaa; line-height: 1.5;">
                        这是一个${cardDef.size === 'small' ? '小型' : 
                                   cardDef.size === 'medium' ? '中型' : '大型'}监控卡片，
                        包含相关的数据监控功能。
                    </p>
                </div>
                <div style="display: flex; gap: 20px; margin-bottom: 20px;">
                    <div style="flex: 1; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px;">
                        <div style="color: #888; font-size: 0.9em;">卡片尺寸</div>
                        <div style="color: #fff; font-size: 1.2em; font-weight: bold; margin-top: 5px;">
                            ${cardDef.size === 'small' ? '小型' : 
                              cardDef.size === 'medium' ? '中型' : '大型'}
                        </div>
                    </div>
                    <div style="flex: 1; background: rgba(0,0,0,0.2); padding: 15px; border-radius: 10px;">
                        <div style="color: #888; font-size: 0.9em;">数据更新</div>
                        <div style="color: #fff; font-size: 1.2em; font-weight: bold; margin-top: 5px;">
                            实时
                        </div>
                    </div>
                </div>
                <div style="display: flex; gap: 10px;">
                    <button onclick="addCardToDashboard('${cardId}'); this.closest('.modal-overlay').remove();" 
                            class="gallery-card-btn btn-add-to-dashboard" style="flex: 1;">
                        添加到仪表板
                    </button>
                    <button onclick="this.closest('.modal-overlay').remove();" 
                            class="gallery-card-btn btn-preview-card" style="flex: 1;">
                        关闭
                    </button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
}

// 初始化页面
document.addEventListener('DOMContentLoaded', function() {
    loadDashboard();
    setupDragAndDrop(); // 初始化拖放功能
    addNotificationAnimations(); // 添加通知动画
    console.log('仪表板页面已加载');
    
    // 加载共享的JavaScript逻辑
    if (typeof initWebSocket === 'function') {
        initWebSocket();
    }
});