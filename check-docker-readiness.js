#!/usr/bin/env node

/**
 * Docker 部署就绪检查脚本
 * 检查所有 Docker 构建所需的文件和配置
 */

const fs = require('fs');
const path = require('path');

console.log('\n🔍 Docker 部署就绪检查\n');
console.log('='.repeat(60));

let allChecksPass = true;
let errorCount = 0;
let warningCount = 0;

// 检查文件是否存在
function checkFile(filePath, description, required = true) {
  const exists = fs.existsSync(filePath);
  const status = exists ? '✅' : (required ? '❌' : '⚠️');
  const message = `${status} ${description}: ${filePath}`;
  
  console.log(message);
  
  if (!exists && required) {
    allChecksPass = false;
    errorCount++;
  } else if (!exists && !required) {
    warningCount++;
  }
  
  return exists;
}

// 检查目录是否存在
function checkDirectory(dirPath, description, required = true) {
  const exists = fs.existsSync(dirPath) && fs.statSync(dirPath).isDirectory();
  const status = exists ? '✅' : (required ? '❌' : '⚠️');
  const message = `${status} ${description}: ${dirPath}`;
  
  console.log(message);
  
  if (!exists && required) {
    allChecksPass = false;
    errorCount++;
  } else if (!exists && !required) {
    warningCount++;
  }
  
  return exists;
}

// 检查 JSON 文件是否有效
function checkJsonFile(filePath, description) {
  if (!checkFile(filePath, description)) {
    return false;
  }
  
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    JSON.parse(content);
    console.log(`  ✅ ${description} 格式正确`);
    return true;
  } catch (error) {
    console.log(`  ❌ ${description} JSON 格式错误: ${error.message}`);
    allChecksPass = false;
    errorCount++;
    return false;
  }
}

// 检查 package.json 中的脚本
function checkPackageScripts(packagePath, requiredScripts) {
  try {
    const pkg = JSON.parse(fs.readFileSync(packagePath, 'utf8'));
    const scripts = pkg.scripts || {};
    
    let allScriptsExist = true;
    for (const script of requiredScripts) {
      if (scripts[script]) {
        console.log(`  ✅ 脚本 "${script}" 存在`);
      } else {
        console.log(`  ❌ 脚本 "${script}" 缺失`);
        allScriptsExist = false;
        allChecksPass = false;
        errorCount++;
      }
    }
    
    return allScriptsExist;
  } catch (error) {
    console.log(`  ❌ 无法读取 package.json: ${error.message}`);
    return false;
  }
}

console.log('\n📦 1. Docker 配置文件');
console.log('-'.repeat(60));
checkFile('Dockerfile', 'Docker 镜像构建文件');
checkFile('docker-compose.yml', 'Docker Compose 完整配置');
checkFile('docker-compose.prod.yml', 'Docker Compose 生产配置');
checkFile('.dockerignore', 'Docker 构建忽略文件');

console.log('\n🔧 2. 环境变量模板');
console.log('-'.repeat(60));
checkFile('.env.docker.example', '完整部署环境变量模板');
checkFile('.env.prod.example', '生产环境环境变量模板');
checkFile('.env.example', '通用环境变量模板', false);

console.log('\n🏗️  3. NestJS 后端必需文件');
console.log('-'.repeat(60));
checkJsonFile('package.json', '后端 package.json');
checkJsonFile('tsconfig.json', 'TypeScript 配置');
checkJsonFile('nest-cli.json', 'NestJS CLI 配置');
checkFile('package-lock.json', 'npm 锁文件', false);

console.log('\n📝 4. 后端构建脚本');
console.log('-'.repeat(60));
checkPackageScripts('package.json', ['build', 'start:prod']);

console.log('\n📂 5. 后端源代码');
console.log('-'.repeat(60));
checkDirectory('src', '后端源代码目录');
checkFile('src/main.ts', '后端入口文件');
checkFile('src/app.module.ts', '应用主模块');

console.log('\n🎨 6. 用户门户前端');
console.log('-'.repeat(60));
checkDirectory('emby-portal', '用户门户目录');
checkJsonFile('emby-portal/package.json', '用户门户 package.json');
checkFile('emby-portal/index.html', '用户门户入口 HTML', false);
checkFile('emby-portal/vite.config.ts', 'Vite 配置', false);

console.log('\n📝 7. 用户门户构建脚本');
console.log('-'.repeat(60));
if (fs.existsSync('emby-portal/package.json')) {
  checkPackageScripts('emby-portal/package.json', ['build']);
}

console.log('\n🎨 8. 管理后台前端');
console.log('-'.repeat(60));
checkDirectory('emby-admin', '管理后台目录');
checkJsonFile('emby-admin/package.json', '管理后台 package.json');
checkFile('emby-admin/index.html', '管理后台入口 HTML', false);
checkFile('emby-admin/vite.config.ts', 'Vite 配置', false);

console.log('\n📝 9. 管理后台构建脚本');
console.log('-'.repeat(60));
if (fs.existsSync('emby-admin/package.json')) {
  checkPackageScripts('emby-admin/package.json', ['build']);
}

console.log('\n📚 10. 文档文件（可选）');
console.log('-'.repeat(60));
checkFile('README.md', '项目说明文档', false);
checkFile('docs/QUICK_START.md', '快速开始指南', false);
checkFile('docs/DEPLOYMENT.md', '部署文档', false);
checkFile('docs/TROUBLESHOOTING.md', '故障排查文档', false);

console.log('\n🛠️  11. 工具文件（可选）');
console.log('-'.repeat(60));
checkFile('Makefile', 'Make 快捷命令', false);
checkFile('docker/build-and-push.sh', 'Linux 构建脚本', false);
checkFile('docker/build-and-push.ps1', 'Windows 构建脚本', false);

// 最终结果
console.log('\n' + '='.repeat(60));
console.log('\n📊 检查结果汇总\n');

if (allChecksPass && errorCount === 0) {
  console.log('✅ 所有必需文件检查通过！');
  console.log('✅ Docker 部署已就绪，可以开始构建。');
  
  if (warningCount > 0) {
    console.log(`\n⚠️  有 ${warningCount} 个可选文件缺失，但不影响部署。`);
  }
  
  console.log('\n🚀 下一步：');
  console.log('   1. 配置环境变量: cp .env.docker.example .env');
  console.log('   2. 构建镜像: docker-compose build');
  console.log('   3. 启动服务: docker-compose up -d');
  console.log('   4. 查看状态: docker-compose ps');
  console.log('   5. 测试访问: curl http://localhost:3000/api/v1/health');
  
  process.exit(0);
} else {
  console.log(`❌ 发现 ${errorCount} 个错误！`);
  console.log('❌ Docker 部署未就绪，请先修复上述问题。');
  
  if (warningCount > 0) {
    console.log(`\n⚠️  有 ${warningCount} 个警告（可选文件缺失）。`);
  }
  
  console.log('\n🔧 建议：');
  console.log('   1. 检查是否在正确的项目目录');
  console.log('   2. 确保已从 Git 拉取最新代码');
  console.log('   3. 查看 docs/TROUBLESHOOTING.md 获取帮助');
  console.log('   4. 如果是新克隆的项目，确保所有文件都已下载');
  
  process.exit(1);
}

