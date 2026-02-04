# 快速开始指南

## 3分钟快速部署

### 步骤1：编译并上传固件（1分钟）

在VSCode中点击左下角的 **Upload** 按钮（箭头图标）

或者使用命令行：
```bash
pio run --target upload
```

### 步骤2：查看实时数据（1分钟）

#### 方法一：使用VSCode内置串口监视器

1. 点击左侧的 **PlatformIO** 图标
2. 点击 **Serial Monitor**（插头图标）
3. 设置波特率为 **115200**
4. 查看实时JSON数据！

#### 方法二：使用命令行

```bash
pio device monitor
```

#### 方法三：使用Arduino IDE

1. 打开Arduino IDE
2. 选择正确的COM端口
3. 打开串口监视器（Ctrl+Shift+M）
4. 设置波特率为115200

### 步骤3：查看Web界面（可选，1分钟）

#### 本地测试（无需ESP32）

1. 右键点击 `web/index.html`
2. 选择 "Open with Live Server"
3. 查看模拟数据展示效果

## 数据示例

串口监视器会显示类似这样的JSON数据：

```json
{"LQR_angle":2.34,"roll_angle":0.12,"LQR_gyro":-0.45,"YAW_gyro":0.23,"z_accel":1.012,"motor1_angle":12.345,"motor2_angle":12.567,"motor1_velocity":5.678,"motor2_velocity":5.890,"LQR_distance":12.456,"LQR_speed":5.789,"robot_speed_diff":1.23,"LQR_u":2.345,"YAW_output":0.123,"angle_control":1.234,"gyro_control":-0.456,"distance_control":0.789,"speed_control":0.123,"servo1_pos":2200,"servo2_pos":1900,"wrobot_height":40,"leg_position_add":12.34,"left_height":42,"right_height":38,"battery":7.65,"joyLHori":15,"joyLVert":0,"joyRHori":0,"joyRVert":-20,"trigLT":0,"trigRT":0,"robot_enabled":true,"sitting_down":0,"jump_flag":0,"obstacle_mode":false,"super_balance_mode":false,"dragon_head_mode":false,"obstacle_level":"","isExecutingAction":false}
```

## 常见问题速查

### Q: 编译失败
**A:** 
- 确认已安装PlatformIO
- 运行 `pio pkg install` 安装依赖
- 检查是否有语法错误

### Q: 串口监视器显示空白
**A:**
- 检查波特率是否为115200
- 确认选择了正确的COM端口
- 尝试按ESP32的复位按钮

### Q: 数据不更新
**A:**
- 确认ESP32正常运行
- 检查串口连接
- 尝试重新上传固件

### Q: 想要完整的Web界面
**A:**
- 详细步骤请查看 [README.md](./README.md)
- 需要安装额外的WiFi库
- 需要上传Web文件到ESP32

## 数据处理示例

### 简单的Python解析器

```python
import serial
import json

ser = serial.Serial('COM3', 115200)

while True:
    line = ser.readline().decode('utf-8').strip()
    if line:
        data = json.loads(line)
        print(f"俯仰: {data['LQR_angle']}°  电池: {data['battery']}V")
```

## 下一步

1. 查看详细文档：[README.md](./README.md)
2. 学习数据格式：README.md的"数据格式"部分
3. 自定义显示：修改web/index.html
4. 调整更新频率：修改src/WebServer.cpp中的WEB_UPDATE_INTERVAL

## 技术支持

详细说明请查看 [README.md](./README.md)
