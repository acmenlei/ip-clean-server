const fs = require('fs');
const axios = require('axios');

// IP地址正则表达式
const IP_REGEX = /\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b/g;

// 从文本中提取IP地址并统计出现次数
function extractIPsWithCount(text) {
    const matches = text.match(IP_REGEX);
    if (!matches) return {};
    
    const ipCount = {};
    matches.forEach(ip => {
        ipCount[ip] = (ipCount[ip] || 0) + 1;
    });
    
    return ipCount;
}

// 查询IP地区信息
async function getIPLocation(ip) {
    try {
        // 使用免费的IP查询API
        const response = await axios.get(`http://ip-api.com/json/${ip}?lang=zh-CN`);
        return response.data;
    } catch (error) {
        console.error(`查询IP ${ip} 失败:`, error.message);
        return null;
    }
}

// 判断是否为广东IP
function isGuangdongIP(locationData) {
    if (!locationData || locationData.status !== 'success') {
        return false;
    }
    
    const region = locationData.regionName || '';
    const city = locationData.city || '';
    
    // 检查是否包含广东相关关键词
    return region.includes('广东') || 
           region.includes('Guangdong') || 
           city.includes('广州') || 
           city.includes('深圳') || 
           city.includes('珠海') || 
           city.includes('汕头') || 
           city.includes('佛山') || 
           city.includes('韶关') || 
           city.includes('湛江') || 
           city.includes('肇庆') || 
           city.includes('江门') || 
           city.includes('茂名') || 
           city.includes('惠州') || 
           city.includes('梅州') || 
           city.includes('汕尾') || 
           city.includes('河源') || 
           city.includes('阳江') || 
           city.includes('清远') || 
           city.includes('东莞') || 
           city.includes('中山') || 
           city.includes('潮州') || 
           city.includes('揭阳') || 
           city.includes('云浮');
}

// 主函数
async function main() {
    try {
        // 读取txt文件
        const filePath = './deny.txt';
        const fileContent = fs.readFileSync(filePath, 'utf8');
        
        // 提取IP地址并统计出现次数
        const ipCountMap = extractIPsWithCount(fileContent);
        const uniqueIPs = Object.keys(ipCountMap);
        console.log(`找到 ${uniqueIPs.length} 个唯一IP地址`);
        
        const guangdongIPs = [];
        const guangdongIPCounts = {};
        
        // 逐个查询IP地区
        for (let i = 0; i < uniqueIPs.length; i++) {
            const ip = uniqueIPs[i];
            const count = ipCountMap[ip];
            console.log(`正在查询 ${i + 1}/${uniqueIPs.length}: ${ip} (出现${count}次)`);
            
            const locationData = await getIPLocation(ip);
            
            if (isGuangdongIP(locationData)) {
                guangdongIPs.push(ip);
                guangdongIPCounts[ip] = count;
                console.log(`✓ ${ip} 是广东IP (${locationData.regionName}, ${locationData.city}) - 出现${count}次`);
            } else {
                console.log(`✗ ${ip} 不是广东IP (${locationData ? locationData.regionName + ', ' + locationData.city : '查询失败'}) - 出现${count}次`);
            }
            
            // 添加延迟避免API限制
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        // 输出结果
        console.log('\n=== 结果 ===');
        console.log(`广东IP数量: ${guangdongIPs.length}`);
        console.log('广东IP列表 (IP: 出现次数):');
        guangdongIPs.forEach(ip => {
            console.log(`${ip}: ${guangdongIPCounts[ip]}次`);
        });
        console.log('\n广东IP列表 (逗号分割):');
        console.log(guangdongIPs.join(','));
        
        // 保存到文件
        const resultContent = guangdongIPs.join(',');
        fs.writeFileSync('./guangdong_ips.txt', resultContent);
        console.log('\n结果已保存到 guangdong_ips.txt');
        
    } catch (error) {
        console.error('程序执行出错:', error.message);
    }
}

// 运行程序
main();
