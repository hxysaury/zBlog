---
title: "pyenv-win 安装与配置"
date: "2026-03-10"
summary: "pyenv是一个简单的 python 版本管理工具。它使您可以轻松地在多个 Python 版本之间切换。它不直接支持 Windows。"
tags:
  - "python"
  - "windows"
categories:
  - "dev-tool"
---





pyenv是一个简单的 python 版本管理工具。它使您可以轻松地在多个 Python 版本之间切换。它不直接支持 Windows。@kirankotari 创建了pyenv-win分支，用于Windows上的pyenv支持，本文以pyenv-win为例，使用pyenv请参考其官方介绍。 

pyenv开源地址：https://github.com/pyenv/pyenv pyenv-win

分支开源地址：https://github.com/pyenv-win/pyenv-win 

本文的安装以二进制文件为例，其他的安装方式请参考其文档。  

**1、下载二进制文件**
下载地址：[https://github.com/pyenv-win/pyenv-win/archive/master.zip](https://github.com/pyenv-win/pyenv-win/archive/master.zip)

**2、将压缩包中的pyenv-win目录解压并放置到一个目录下**

本文存放位置：`D:\SoftWare\Python\pyenv\pyenv-win`


![](/imgs/pyenv-win安装与配置/images/Pasted%20image%2020251114145548.png)


**3、配置环境变量**


![](/imgs/pyenv-win安装与配置/images/Pasted%20image%2020251114145641.png)


![](/imgs/pyenv-win安装与配置/images/Pasted%20image%2020251114145707.png)




**4、测试**


1. 查看支持的python版本列表

```python
pyenv install -l
# 查看所有可安装的版本 
pyenv install --list 

# 查看特定版本（如 3.12 系列） 
pyenv install --list | grep "3.12"
```

2. 安装一个版本
```
pyenv install 2.7.18
```
3. 将python设置为全局版本
```
pyenv global 2.7.18
```

4. 查看安装的所有python版本
```
pyenv versions
```

5. 查看使用的python版本及路径
```
pyenv version
```

6. 卸载python版本
```
pyenv uninstall 2.7.18
```

7. 重建环境变量，每当你增删 Python 版本或带有可执行文件的包（如 pip）以后，都应该执行一次本命令
```
 pyenv rehash
```

