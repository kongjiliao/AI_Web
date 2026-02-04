// WebSocket连接配置
const WS_URL = 'ws://192.168.4.1:81'; // ESP32的WebSocket地址
const RECONNECT_INTERVAL = 3000; // 重连间隔（毫秒）

let ws = null;
let reconnectTimer = null;
let lastUpdateTime = 0;
let updateCount = 0;

// 初始化WebSocket连接
function initWebSocket() {
    ws = new WebSocket(WS_URL);

    ws.onopen = function() {
        console.log('WebSocket连接已建立');
        updateConnectionStatus(true);
        if (reconnectTimer) {
            clearInterval(reconnectTimer);
            reconnectTimer = null;
        }
    };

    ws.onmessage = function(event) {
        try {
            const data = JSON.parse(event.data);
            updateDisplay(data);
            updateRate();
        } catch (e) {
            console.error('解析数据失败:', e);
        }
    };

    ws.onclose = function() {
        console.log('WebSocket连接已断开');
        updateConnectionStatus(false);
        scheduleReconnect();
    };

    ws.onerror = function(error) {
        console.error('WebSocket错误:', error);
        updateConnectionStatus(false);
    };
}

// 更新连接状态
function updateConnectionStatus(connected) {
    const statusElement = document.getElementById('connection-status');
    if (connected) {
        statusElement.textContent = '已连接';
        statusElement.className = 'status connected';
    } else {
        statusElement.textContent = '未连接';
        statusElement.className = 'status disconnected';
    }
}

// 安排重连
function scheduleReconnect() {
    if (!reconnectTimer) {
        reconnectTimer = setInterval(function() {
            console.log('尝试重新连接...');
            initWebSocket();
        }, RECONNECT_INTERVAL);
    }
}

// 更新显示数据
function updateDisplay(data) {
    // IMU数据
    updateValue('LQR_angle', data.LQR_angle?.toFixed(2));
    updateValue('roll_angle', data.roll_angle?.toFixed(2));
    updateValue('LQR_gyro', data.LQR_gyro?.toFixed(2));
    updateValue('YAW_gyro', data.YAW_gyro?.toFixed(2));
    updateValue('z_accel', data.z_accel?.toFixed(3));
    updateBar('z_accel_bar', data.z_accel, 0, 3);

    // 电机数据
    updateValue('motor1_angle', data.motor1_angle?.toFixed(3));
    updateValue('motor2_angle', data.motor2_angle?.toFixed(3));
    updateValue('motor1_velocity', data.motor1_velocity?.toFixed(3));
    updateValue('motor2_velocity', data.motor2_velocity?.toFixed(3));
    updateValue('LQR_distance', data.LQR_distance?.toFixed(3));
    updateValue('LQR_speed', data.LQR_speed?.toFixed(3));
    updateValue('robot_speed_diff', data.robot_speed_diff?.toFixed(2));

    // 更新轮子状态
    const wheelStatus = document.getElementById('wheel_status');
    if (data.robot_speed_diff > 18.0) {
        wheelStatus.textContent = '离地';
        wheelStatus.className = 'status-badge warning';
    } else if (data.robot_speed_diff < -9.0) {
        wheelStatus.textContent = '着地';
        wheelStatus.className = 'status-badge normal';
    } else {
        wheelStatus.textContent = '正常';
        wheelStatus.className = 'status-badge normal';
    }

    // 控制数据
    updateValue('LQR_u', data.LQR_u?.toFixed(3));
    updateBar('LQR_u_bar', data.LQR_u, -8, 8);
    updateValue('YAW_output', data.YAW_output?.toFixed(3));
    updateValue('angle_control', data.angle_control?.toFixed(3));
    updateValue('gyro_control', data.gyro_control?.toFixed(3));
    updateValue('distance_control', data.distance_control?.toFixed(3));
    updateValue('speed_control', data.speed_control?.toFixed(3));

    // 舵机数据
    updateValue('servo1_pos', data.servo1_pos?.toFixed(0));
    updateValue('servo2_pos', data.servo2_pos?.toFixed(0));
    updateValue('wrobot_height', data.wrobot_height?.toFixed(0));
    updateValue('leg_position_add', data.leg_position_add?.toFixed(2));
    updateValue('left_height', data.left_height?.toFixed(0));
    updateValue('right_height', data.right_height?.toFixed(0));

    // 电源数据
    updateValue('battery', data.battery?.toFixed(2));
    const batteryPercent = ((data.battery - 6.0) / (8.4 - 6.0)) * 100;
    updateBar('battery_bar', data.battery, 6.0, 8.4);
    
    const batteryStatus = document.getElementById('battery_status');
    if (data.battery >= 7.8) {
        batteryStatus.textContent = '良好';
        batteryStatus.className = 'status-badge normal';
    } else {
        batteryStatus.textContent = '低电量';
        batteryStatus.className = 'status-badge danger';
    }

    // 控制器输入
    updateValue('joyLHori', data.joyLHori?.toFixed(0));
    updateValue('joyLVert', data.joyLVert?.toFixed(0));
    updateValue('joyRHori', data.joyRHori?.toFixed(0));
    updateValue('joyRVert', data.joyRVert?.toFixed(0));
    updateValue('trigLT', data.trigLT?.toFixed(0));
    updateValue('trigRT', data.trigRT?.toFixed(0));

    // 系统状态
    updateBoolean('robot_enabled', data.robot_enabled);
    updateBoolean('sitting_down', data.sitting_down > 0);
    updateBoolean('jump_flag', data.jump_flag > 0);
    updateBoolean('obstacle_mode', data.obstacle_mode);
    updateBoolean('super_balance_mode', data.super_balance_mode);
    updateBoolean('dragon_head_mode', data.dragon_head_mode);
    
    updateValue('obstacle_level', data.obstacle_level || '--');
    updateBoolean('isExecutingAction', data.isExecutingAction);

    // 时间数据
    updateValue('uptime', (millis() - data.startTime) / 1000);
}

// 更新数值显示
function updateValue(elementId, value) {
    const element = document.getElementById(elementId);
    if (element && value !== undefined && value !== null) {
        if (element.textContent !== value) {
            element.textContent = value;
            element.classList.add('changing');
            setTimeout(() => element.classList.remove('changing'), 300);
        }
    }
}

// 更新布尔值显示
function updateBoolean(elementId, value) {
    const element = document.getElementById(elementId);
    if (element && value !== undefined) {
        const displayValue = value ? '是' : '否';
        if (element.textContent !== displayValue) {
            element.textContent = displayValue;
            element.classList.add('changing');
            setTimeout(() => element.classList.remove('changing'), 300);
        }
    }
}

// 更新进度条
function updateBar(elementId, value, min, max) {
    const element = document.getElementById(elementId);
    if (element && value !== undefined && value !== null) {
        let percent = ((value - min) / (max - min)) * 100;
        percent = Math.max(0, Math.min(100, percent));
        element.style.width = percent + '%';
        
        // 根据数值改变颜色
        if (percent < 20) {
            element.style.background = 'linear-gradient(90deg, #ff6b6b, #ee5a24)';
        } else if (percent < 50) {
            element.style.background = 'linear-gradient(90deg, #ffd93d, #ff9500)';
        } else {
            element.style.background = 'linear-gradient(90deg, #00d9ff, #00ff88)';
        }
    }
}

// 更新频率计算
function updateRate() {
    const now = Date.now();
    if (lastUpdateTime > 0) {
        const delta = now - lastUpdateTime;
        updateCount++;
        if (updateCount >= 10) {
            const rate = (1000 / delta).toFixed(1);
            updateValue('update_rate', rate);
            updateCount = 0;
        }
    }
    lastUpdateTime = now;
}

// 模拟数据（用于测试，当没有连接时）
function simulateData() {
    return {
        // IMU数据
        LQR_angle: Math.random() * 10 - 5,
        roll_angle: Math.random() * 6 - 3,
        LQR_gyro: Math.random() * 20 - 10,
        YAW_gyro: Math.random() * 10 - 5,
        z_accel: 1.0 + Math.random() * 0.3,
        
        // 电机数据
        motor1_angle: Math.random() * 100,
        motor2_angle: Math.random() * 100,
        motor1_velocity: Math.random() * 20 - 10,
        motor2_velocity: Math.random() * 20 - 10,
        LQR_distance: Math.random() * 10 - 5,
        LQR_speed: Math.random() * 15 - 7.5,
        robot_speed_diff: Math.random() * 5 - 2.5,
        
        // 控制数据
        LQR_u: Math.random() * 4 - 2,
        YAW_output: Math.random() * 2 - 1,
        angle_control: Math.random() * 2 - 1,
        gyro_control: Math.random() * 1 - 0.5,
        distance_control: Math.random() * 1 - 0.5,
        speed_control: Math.random() * 2 - 1,
        
        // 舵机数据
        servo1_pos: 2000 + Math.random() * 400,
        servo2_pos: 2000 + Math.random() * 400,
        wrobot_height: 30 + Math.random() * 20,
        leg_position_add: Math.random() * 50 - 25,
        left_height: 30 + Math.random() * 20,
        right_height: 30 + Math.random() * 20,
        
        // 电源数据
        battery: 7.0 + Math.random() * 1.5,
        
        // 控制器输入
        joyLHori: Math.random() * 200 - 100,
        joyLVert: Math.random() * 200 - 100,
        joyRHori: Math.random() * 200 - 100,
        joyRVert: Math.random() * 200 - 100,
        trigLT: Math.random() * 1023,
        trigRT: Math.random() * 1023,
        
        // 系统状态
        robot_enabled: Math.random() > 0.3,
        sitting_down: Math.random() > 0.7 ? 0 : 1,
        jump_flag: Math.random() > 0.8 ? 1 : 0,
        obstacle_mode: Math.random() > 0.9,
        super_balance_mode: Math.random() > 0.8,
        dragon_head_mode: Math.random() > 0.8,
        obstacle_level: ['low', 'mid', 'high'][Math.floor(Math.random() * 3)],
        isExecutingAction: Math.random() > 0.7,
        
        startTime: Date.now()
    };
}

// 页面加载完成后初始化
window.onload = function() {
    console.log('初始化机器人监控系统...');
    
    // 初始化折叠面板
    initCollapsiblePanels();
    
    // 初始化PID模拟调节
    initPIDSimulation();
    
    // 尝试连接WebSocket
    initWebSocket();
    
    // 检查是否在本地开发环境，如果是则使用模拟数据
    if (window.location.hostname === '127.0.0.1') {
        console.log('本地开发模式，使用模拟数据');
        setInterval(function() {
            const mockData = simulateData();
            updateDisplay(mockData);
            updateRate();
        }, 100);
    }
};

// 页面卸载时关闭连接
window.onbeforeunload = function() {
    if (ws) {
        ws.close();
    }
    if (reconnectTimer) {
        clearInterval(reconnectTimer);
    }
};

// 初始化折叠面板
function initCollapsiblePanels() {
    const panels = document.querySelectorAll('.collapsible-panel');
    
    panels.forEach(panel => {
        const header = panel.querySelector('.panel-header');
        const content = panel.querySelector('.panel-content');
        const icon = panel.querySelector('.collapse-icon');
        
        // 从localStorage读取折叠状态
        const panelId = panel.className.split(' ').find(cls => cls.includes('-panel'));
        const isCollapsed = localStorage.getItem(`panel_${panelId}`) === 'true';
        
        // 设置初始状态
        if (isCollapsed) {
            panel.classList.add('collapsed');
        }
        
        // 点击头部切换折叠状态
        header.addEventListener('click', () => {
            panel.classList.toggle('collapsed');
            const nowCollapsed = panel.classList.contains('collapsed');
            
            // 保存状态到localStorage
            localStorage.setItem(`panel_${panelId}`, nowCollapsed);
            
            // 更新图标
            if (icon) {
                icon.textContent = nowCollapsed ? '▶' : '▼';
            }
        });
        
        // 设置初始图标
        if (icon) {
            icon.textContent = panel.classList.contains('collapsed') ? '▶' : '▼';
        }
    });
}

// PID模拟控制器类
class PIDController {
    constructor(Kp = 1.0, Ki = 0.0, Kd = 0.0) {
        this.Kp = Kp;
        this.Ki = Ki;
        this.Kd = Kd;
        this.integral = 0;
        this.previousError = 0;
        this.previousTime = Date.now();
        this.output = 0;
    }
    
    compute(setpoint, measurement) {
        const currentTime = Date.now();
        const deltaTime = (currentTime - this.previousTime) / 1000; // 转换为秒
        
        if (deltaTime <= 0) {
            return this.output;
        }
        
        const error = setpoint - measurement;
        
        // 比例项
        const proportional = this.Kp * error;
        
        // 积分项（避免积分饱和）
        this.integral += error * deltaTime;
        const integral = this.Ki * this.integral;
        
        // 微分项（防止突变）
        const derivative = this.Kd * ((error - this.previousError) / deltaTime);
        
        // 计算输出
        this.output = proportional + integral + derivative;
        
        // 更新状态
        this.previousError = error;
        this.previousTime = currentTime;
        
        return this.output;
    }
    
    reset() {
        this.integral = 0;
        this.previousError = 0;
        this.previousTime = Date.now();
        this.output = 0;
    }
    
    setParameters(Kp, Ki, Kd) {
        this.Kp = Kp;
        this.Ki = Ki;
        this.Kd = Kd;
        this.reset();
    }
}

// PID模拟系统
class PIDSimulation {
    constructor() {
        this.pid = new PIDController();
        this.isRunning = false;
        this.simulationInterval = null;
        this.startTime = 0;
        this.currentTime = 0;
        this.currentAngle = 0; // 当前俯仰角度（模拟系统状态）
        this.targetAngle = 0;
        this.dataHistory = {
            time: [],
            angle: [],
            target: [],
            error: [],
            output: []
        };
        this.maxDataPoints = 200;
        this.chart = null;
        this.chartCtx = null;
        this.sampleTime = 100; // ms
    }
    
    initChart() {
        const canvas = document.getElementById('pidChart');
        if (!canvas) return;
        
        this.chartCtx = canvas.getContext('2d');
        this.drawChart();
    }
    
    drawChart() {
        if (!this.chartCtx) return;
        
        const ctx = this.chartCtx;
        const canvas = ctx.canvas;
        const width = canvas.width;
        const height = canvas.height;
        
        // 清除画布
        ctx.clearRect(0, 0, width, height);
        
        // 绘制背景
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(0, 0, width, height);
        
        // 绘制网格
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 1;
        
        // 水平网格
        for (let i = 0; i <= 10; i++) {
            const y = height * (i / 10);
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // 垂直网格
        for (let i = 0; i <= 20; i++) {
            const x = width * (i / 20);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        
        // 如果没有数据，显示提示
        if (this.dataHistory.time.length < 2) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.font = '16px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('等待模拟数据...', width / 2, height / 2);
            return;
        }
        
        // 计算数据范围
        const timeRange = this.dataHistory.time[this.dataHistory.time.length - 1] - this.dataHistory.time[0];
        const minAngle = Math.min(...this.dataHistory.angle, ...this.dataHistory.target);
        const maxAngle = Math.max(...this.dataHistory.angle, ...this.dataHistory.target);
        const angleRange = Math.max(1, maxAngle - minAngle);
        
        // 绘制坐标轴
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        
        // X轴（时间）
        ctx.beginPath();
        ctx.moveTo(0, height - 20);
        ctx.lineTo(width, height - 20);
        ctx.stroke();
        
        // Y轴（角度）
        ctx.beginPath();
        ctx.moveTo(40, 0);
        ctx.lineTo(40, height);
        ctx.stroke();
        
        // 绘制目标角度曲线（绿色）
        this.drawCurve(ctx, this.dataHistory.time, this.dataHistory.target, 
                       timeRange, minAngle, angleRange, width, height, '#00ff88');
        
        // 绘制实际角度曲线（蓝色）
        this.drawCurve(ctx, this.dataHistory.time, this.dataHistory.angle,
                       timeRange, minAngle, angleRange, width, height, '#00d9ff');
        
        // 绘制误差曲线（红色）
        this.drawCurve(ctx, this.dataHistory.time, this.dataHistory.error,
                       timeRange, minAngle, angleRange, width, height, '#ff6b6b');
        
        // 绘制图例
        this.drawLegend(ctx, width, height);
    }
    
    drawCurve(ctx, xData, yData, xRange, yMin, yRange, width, height, color) {
        if (xData.length < 2) return;
        
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        for (let i = 0; i < xData.length; i++) {
            const x = 40 + ((xData[i] - xData[0]) / xRange) * (width - 80);
            const y = height - 20 - ((yData[i] - yMin) / yRange) * (height - 40);
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.stroke();
    }
    
    drawLegend(ctx, width, height) {
        const legends = [
            { text: '目标角度', color: '#00ff88' },
            { text: '实际角度', color: '#00d9ff' },
            { text: '误差', color: '#ff6b6b' }
        ];
        
        ctx.font = '12px Arial';
        ctx.textAlign = 'left';
        
        legends.forEach((legend, index) => {
            const y = 20 + index * 25;
            
            // 颜色方块
            ctx.fillStyle = legend.color;
            ctx.fillRect(50, y - 8, 15, 15);
            
            // 文字
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            ctx.fillText(legend.text, 70, y);
        });
    }
    
    updateData(angle, target, error, output, time) {
        // 添加数据点
        this.dataHistory.time.push(time);
        this.dataHistory.angle.push(angle);
        this.dataHistory.target.push(target);
        this.dataHistory.error.push(error);
        this.dataHistory.output.push(output);
        
        // 限制数据点数量
        if (this.dataHistory.time.length > this.maxDataPoints) {
            this.dataHistory.time.shift();
            this.dataHistory.angle.shift();
            this.dataHistory.target.shift();
            this.dataHistory.error.shift();
            this.dataHistory.output.shift();
        }
        
        // 重绘图表
        this.drawChart();
    }
    
    simulateStep() {
        if (!this.isRunning) return;
        
        // 模拟系统：二阶惯性系统响应PID控制
        const output = this.pid.compute(this.targetAngle, this.currentAngle);
        
        // 简单的物理模拟：角度变化与输出成正比，有惯性和阻尼
        const acceleration = output * 0.1; // 控制输出转换为加速度
        const velocity = (this.currentAngle - this.previousAngle || 0) * 0.9 + acceleration * (this.sampleTime / 1000);
        this.previousAngle = this.currentAngle;
        this.currentAngle += velocity * (this.sampleTime / 1000);
        
        // 添加一些随机扰动（模拟噪声）
        this.currentAngle += (Math.random() - 0.5) * 0.05;
        
        // 计算误差
        const error = this.targetAngle - this.currentAngle;
        
        // 更新时间
        this.currentTime += this.sampleTime / 1000; // 转换为秒
        
        // 更新显示
        this.updateDisplay(this.currentAngle, this.targetAngle, error, output, this.currentTime);
        
        // 更新数据历史
        this.updateData(this.currentAngle, this.targetAngle, error, output, this.currentTime);
    }
    
    updateDisplay(angle, target, error, output, time) {
        document.getElementById('pidCurrentAngle').textContent = angle.toFixed(2);
        document.getElementById('pidOutput').textContent = output.toFixed(2);
        document.getElementById('pidError').textContent = error.toFixed(2);
        document.getElementById('pidTime').textContent = time.toFixed(1);
        
        // 高亮显示
        ['pidCurrentAngle', 'pidOutput', 'pidError', 'pidTime'].forEach(id => {
            const element = document.getElementById(id);
            element.classList.add('changing');
            setTimeout(() => element.classList.remove('changing'), 300);
        });
    }
    
    start() {
        if (this.isRunning) return;
        
        this.isRunning = true;
        this.startTime = Date.now();
        this.currentTime = 0;
        this.previousAngle = this.currentAngle;
        
        // 启动模拟循环
        this.simulationInterval = setInterval(() => {
            this.simulateStep();
        }, this.sampleTime);
        
        // 更新按钮状态
        document.getElementById('pidStart').textContent = '停止模拟';
        document.getElementById('pidStart').classList.remove('btn-start');
        document.getElementById('pidStart').classList.add('btn-reset');
    }
    
    stop() {
        if (!this.isRunning) return;
        
        this.isRunning = false;
        clearInterval(this.simulationInterval);
        this.simulationInterval = null;
        
        // 更新按钮状态
        document.getElementById('pidStart').textContent = '开始模拟';
        document.getElementById('pidStart').classList.remove('btn-reset');
        document.getElementById('pidStart').classList.add('btn-start');
    }
    
    reset() {
        this.stop();
        this.pid.reset();
        this.currentAngle = 0;
        this.targetAngle = 0;
        this.currentTime = 0;
        this.previousAngle = 0;
        
        // 清空数据历史
        this.dataHistory = {
            time: [],
            angle: [],
            target: [],
            error: [],
            output: []
        };
        
        // 重置显示
        this.updateDisplay(0, 0, 0, 0, 0);
        
        // 重绘图表
        this.drawChart();
        
        // 重置滑块到默认值
        document.getElementById('targetAngle').value = 0;
        document.getElementById('targetAngleValue').textContent = '0.0°';
        document.getElementById('Kp').value = 1.0;
        document.getElementById('KpValue').textContent = '1.00';
        document.getElementById('Ki').value = 0.0;
        document.getElementById('KiValue').textContent = '0.000';
        document.getElementById('Kd').value = 0.0;
        document.getElementById('KdValue').textContent = '0.000';
    }
    
    updateParameters() {
        const Kp = parseFloat(document.getElementById('Kp').value);
        const Ki = parseFloat(document.getElementById('Ki').value);
        const Kd = parseFloat(document.getElementById('Kd').value);
        const sampleTime = parseInt(document.getElementById('sampleTime').value);
        const targetAngle = parseFloat(document.getElementById('targetAngle').value);
        
        this.pid.setParameters(Kp, Ki, Kd);
        this.sampleTime = sampleTime;
        this.targetAngle = targetAngle;
    }
    
    exportData() {
        if (this.dataHistory.time.length === 0) {
            alert('没有数据可导出');
            return;
        }
        
        // 创建CSV内容
        let csv = '时间(s),目标角度(°),实际角度(°),误差(°),PID输出\n';
        
        for (let i = 0; i < this.dataHistory.time.length; i++) {
            csv += `${this.dataHistory.time[i].toFixed(2)},${this.dataHistory.target[i].toFixed(2)},${this.dataHistory.angle[i].toFixed(2)},${this.dataHistory.error[i].toFixed(2)},${this.dataHistory.output[i].toFixed(2)}\n`;
        }
        
        // 创建下载链接
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pid_simulation_${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

// 创建PID模拟实例
const pidSimulation = new PIDSimulation();

// 初始化PID模拟
function initPIDSimulation() {
    // 初始化图表
    pidSimulation.initChart();
    
    // 绑定滑块事件
    const sliders = ['targetAngle', 'Kp', 'Ki', 'Kd', 'sampleTime'];
    sliders.forEach(sliderId => {
        const slider = document.getElementById(sliderId);
        if (slider) {
            slider.addEventListener('input', () => {
                // 更新显示值
                const value = slider.value;
                const displayId = `${sliderId}Value`;
                const displayElement = document.getElementById(displayId);
                
                if (displayElement) {
                    if (sliderId === 'targetAngle') {
                        displayElement.textContent = `${parseFloat(value).toFixed(1)}°`;
                    } else if (sliderId === 'sampleTime') {
                        displayElement.textContent = `${value}ms`;
                    } else {
                        displayElement.textContent = parseFloat(value).toFixed(sliderId === 'Kp' ? 2 : 3);
                    }
                }
                
                // 更新模拟参数
                if (sliderId !== 'sampleTime') {
                    pidSimulation.updateParameters();
                } else {
                    pidSimulation.sampleTime = parseInt(value);
                }
                
                // 如果模拟正在运行，更新目标角度
                if (sliderId === 'targetAngle' && pidSimulation.isRunning) {
                    pidSimulation.targetAngle = parseFloat(value);
                }
            });
        }
    });
    
    // 绑定按钮事件
    document.getElementById('pidStart').addEventListener('click', () => {
        if (pidSimulation.isRunning) {
            pidSimulation.stop();
        } else {
            pidSimulation.updateParameters();
            pidSimulation.start();
        }
    });
    
    document.getElementById('pidReset').addEventListener('click', () => {
        pidSimulation.reset();
    });
    
    document.getElementById('pidExport').addEventListener('click', () => {
        pidSimulation.exportData();
    });
    
    // 初始化显示值
    sliders.forEach(sliderId => {
        const slider = document.getElementById(sliderId);
        const displayId = `${sliderId}Value`;
        const displayElement = document.getElementById(displayId);
        
        if (slider && displayElement) {
            if (sliderId === 'targetAngle') {
                displayElement.textContent = `${parseFloat(slider.value).toFixed(1)}°`;
            } else if (sliderId === 'sampleTime') {
                displayElement.textContent = `${slider.value}ms`;
            } else {
                displayElement.textContent = parseFloat(slider.value).toFixed(sliderId === 'Kp' ? 2 : 3);
            }
        }
    });
}

// 添加millis函数（ESP32的millis等效函数）
function millis() {
    return Date.now();
}
