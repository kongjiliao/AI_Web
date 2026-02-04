# 机器人实时监测系统 - Web界面

## 概述

这是一个为平衡机器人设计的实时Web监控系统，可以动态显示所有测量的物理值，包括IMU数据、电机数据、控制参数、电源状态等。

**注意：** 当前版本使用串口JSON输出模式，无需额外WiFi库依赖，通过串口监视器即可查看实时数据。

## 功能特性

### 实时监测的数据
- **IMU惯性测量单元**：俯仰角度、横滚角度、角速度、Z轴加速度
- **电机数据**：轴角度、角速度、平均位移、平均速度、速度变化率
- **控制数据**：LQR控制输出、偏航输出、各PID控制分量
- **舵机数据**：位置、机身高度、腿部补偿量
- **电源数据**：电池电压、电量状态
- **控制器输入**：摇杆位置、扳机键值
- **系统状态**：机器人状态、跳跃状态、越障模式等

### 界面特性
- 实时数据更新（10Hz）
- 美观的暗色主题界面
- 响应式设计，支持移动设备
- 可视化进度条显示
- 状态指示器和警告提示
- WebSocket实时通信（本地测试模式）
- 串口JSON输出（当前生产模式）

## 当前工作模式

### 串口JSON模式（推荐）

ESP32通过串口以JSON格式输出所有传感器数据，可以通过串口监视器查看。

**优点：**
- 无需额外WiFi库依赖
- 编译简单，无复杂依赖
- 串口监视器即可查看数据
- 数据格式标准，易于解析

**数据示例：**
```json
{"LQR_angle":2.34,"roll_angle":0.12,"LQR_gyro":-0.45,"YAW_gyro":0.23,"z_accel":1.012,"motor1_angle":12.345,"motor2_angle":12.567,...}
```

### 本地Web测试模式

直接在浏览器中打开`index.html`，会显示模拟数据用于测试界面效果。

## 使用方法

### 1. 编译并上传固件

```bash
pio run --target upload
```

### 2. 查看实时数据

#### 方法一：使用PlatformIO串口监视器

在VSCode中：
1. 点击左侧的PlatformIO图标
2. 点击"Serial Monitor"（插头图标）
3. 设置波特率为115200
4. 查看实时JSON数据

#### 方法二：使用Arduino IDE串口监视器

1. 打开Arduino IDE
2. 选择正确的COM端口
3. 打开串口监视器
4. 设置波特率为115200
5. 查看实时JSON数据

#### 方法三：使用命令行

```bash
pio device monitor
```

### 3. 测试Web界面（可选）

#### 本地测试（无需ESP32）

1. 安装Live Server扩展（VSCode）
2. 右键点击`web/index.html`
3. 选择"Open with Live Server"
4. 页面会显示模拟数据

#### 自行部署到ESP32（需要WiFi库）

如果需要完整的Web功能，需要：
1. 安装WiFi、WebServer、WebSockets库
2. 配置WiFi热点
3. 上传Web文件到SPIFFS
4. 访问ESP32的Web界面

详细步骤见"高级配置"部分。

## 数据格式

### JSON结构

```json
{
  "LQR_angle": 2.34,              // 俯仰角度 (度）
  "roll_angle": 0.12,             // 横滚角度 (度）
  "LQR_gyro": -0.45,             // 俯仰角速度 (度/秒）
  "YAW_gyro": 0.23,               // 偏航角速度 (度/秒）
  "z_accel": 1.012,                // Z轴加速度 (g）
  
  "motor1_angle": 12.345,         // 电机1轴角度 (弧度）
  "motor2_angle": 12.567,         // 电机2轴角度 (弧度）
  "motor1_velocity": 5.678,        // 电机1角速度 (弧度/秒）
  "motor2_velocity": 5.890,        // 电机2角速度 (弧度/秒）
  "LQR_distance": 12.456,          // 平均位移量 (弧度）
  "LQR_speed": 5.789,              // 平均速度 (弧度/秒）
  "robot_speed_diff": 1.23,        // 速度变化率 (弧度/秒）
  
  "LQR_u": 2.345,                 // LQR控制输出 (伏特）
  "YAW_output": 0.123,            // 偏航输出 (伏特）
  "angle_control": 1.234,         // 角度控制 (伏特）
  "gyro_control": -0.456,          // 角速度控制 (伏特）
  "distance_control": 0.789,       // 位移控制 (伏特）
  "speed_control": 0.123,          // 速度控制 (伏特）
  
  "servo1_pos": 2200,              // 舵机1位置 (脉冲值）
  "servo2_pos": 1900,              // 舵机2位置 (脉冲值）
  "wrobot_height": 40,              // 机身高度 (级别 30-50）
  "leg_position_add": 12.34,        // 腿部补偿量 (脉冲值）
  "left_height": 42,                // 左腿高度 (级别）
  "right_height": 38,               // 右腿高度 (级别）
  
  "battery": 7.65,                  // 电池电压 (伏特）
  
  "joyLHori": 15,                  // 左摇杆X (-100~100）
  "joyLVert": 0,                    // 左摇杆Y (-100~100）
  "joyRHori": 0,                    // 右摇杆X (-100~100）
  "joyRVert": -20,                 // 右摇杆Y (-100~100）
  "trigLT": 0,                      // 左扳机 (0-1023）
  "trigRT": 0,                      // 右扳机 (0-1023）
  
  "robot_enabled": true,             // 机器人启用状态
  "sitting_down": 0,                // 坐下状态
  "jump_flag": 0,                   // 跳跃状态
  "obstacle_mode": false,            // 越障模式
  "super_balance_mode": false,       // 超级平衡模式
  "dragon_head_mode": false,          // 龙头模式
  "obstacle_level": "",               // 越障等级
  "isExecutingAction": false         // 执行动作状态
}
```

## 高级配置

### 启用完整Web功能（需要WiFi）

如果需要在ESP32上运行完整的Web服务器，需要：

#### 1. 安装依赖库

在`platformio.ini`中添加：

```ini
lib_deps = 
    https://github.com/bblanchon/ArduinoJson.git
    https://github.com/Links2004/arduinoWebSockets.git
```

#### 2. 修改WebServer.cpp

将简化版的串口输出替换为完整的WebSocket实现（参考注释中的完整版本）

#### 3. 上传Web文件

```bash
mkdir data
cp web/index.html data/
cp web/styles.css data/
cp web/app.js data/
pio run --target uploadfs
```

#### 4. 配置WiFi

在WebServer.cpp中添加：

```cpp
void initWebSystem() {
    WiFi.softAP("YourRobot", "password123");
    // ... 其他初始化
}
```

## 数据处理示例

### Python解析JSON数据

```python
import serial
import json

# 打开串口
ser = serial.Serial('COM3', 115200)  # Windows
# ser = serial.Serial('/dev/ttyUSB0', 115200)  # Linux

while True:
    line = ser.readline().decode('utf-8').strip()
    if line:
        try:
            data = json.loads(line)
            print(f"俯仰角度: {data['LQR_angle']}°")
            print(f"电池电压: {data['battery']}V")
        except json.JSONDecodeError:
            pass
```

### JavaScript解析JSON数据

```javascript
// 假设从串口或WebSocket获取数据
function parseRobotData(jsonString) {
    const data = JSON.parse(jsonString);
    
    console.log('俯仰角度:', data.LQR_angle + '°');
    console.log('电池电压:', data.battery + 'V');
    console.log('机器人状态:', data.robot_enabled ? '启用' : '禁用');
}
```

## 故障排除

### 编译错误

**Q: 提示找不到某些标识符**
- A: 确认WebServer.cpp是简化版（串口JSON模式）
- A: 如果要使用完整版，需要安装所有依赖库

### 串口无数据

**Q: 串口监视器显示空白**
- A: 检查波特率是否为115200
- A: 确认选择了正确的COM端口
- A: 检查ESP32是否正常启动

### 数据格式错误

**Q: JSON解析失败**
- A: 确认串口行尾符设置正确（通常为LF或CR+LF）
- A: 检查数据是否完整

## 性能优化

### 调整更新频率

在`WebServer.cpp`中修改：

```cpp
const unsigned long WEB_UPDATE_INTERVAL = 50;  // 50ms = 20Hz
// const unsigned long WEB_UPDATE_INTERVAL = 100; // 100ms = 10Hz（默认）
// const unsigned long WEB_UPDATE_INTERVAL = 20;  // 20ms = 50Hz
```

### 减少数据量

如果只需要部分数据，可以在`sendRobotData()`中注释掉不需要的字段：

```cpp
// json += "\"some_unneeded_field\":" + String(value) + ",";
```

## 文件结构

```
wrobot-master/v1.3/
├── web/                           # Web界面源文件
│   ├── index.html                # 主页面
│   ├── styles.css                # 样式文件
│   ├── app.js                   # JavaScript逻辑
│   ├── README.md                # 本文档
│   └── QUICKSTART.md            # 快速开始
├── src/
│   ├── main.cpp                 # 主程序（已集成WebServer）
│   ├── WebServer.h              # Web服务器头文件
│   └── WebServer.cpp            # Web服务器实现（简化版）
└── platformio.ini                # 项目配置
```

## 技术支持

- PlatformIO文档：https://docs.platformio.org/
- ESP32 Arduino文档：https://docs.espressif.com/projects/arduino-esp32/

## 更新日志

### v1.1.0 (2025-02-04)
- 简化为串口JSON输出模式
- 移除复杂WiFi/WebSocket依赖
- 添加详细的数据格式说明
- 添加Python和JavaScript数据处理示例

### v1.0.0 (2025-02-04)
- 初始版本
- 支持所有主要传感器数据
- WebSocket实时通信（完整版）
- 响应式Web界面

## 许可证

本监控系统遵循项目的原有许可证。
