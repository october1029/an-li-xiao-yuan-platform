// pages/release/release.js
Page({
    /**
     * 页面的初始数据
     */
    data: {
      schoolPicker: ["安徽理工大学（淮南）", "安徽理工大学（合肥）", "校外"],
      schoolId: "未选择",
      openid: "",
      indexTitle: 0, // 0=失物招领，1=寻物启事
      thing: [
        { str: "证件" },
        { str: "服饰" },
        { str: "数码" },
        { str: "日用品" },
        { str: "其他" }
      ],
      thingLocation: [
        { str: "本人代管" },
        { str: "拾取处" },
        { str: "其他" }
      ],
      // 失物招领发布变量
      imageBase64: "", 
      addRess: "", 
      img: "", 
      remark: "", 
      nowLocation: "", 
      title: "", 
      nowThing: "", 
      offOn: 0, 
      // 寻物启事发布变量
      seekImageBase64: "", 
      seekNowThing: "", 
      seekTitle: "", 
      seekRemark: "", 
      callOrVxIndex: 0, 
      callOrVx: "", 
      seekImg: ""
    },
  
    // 学校选择器
    schoolPicker(e) {
      this.setData({
        schoolId: this.data.schoolPicker[e.detail.value]
      });
    },
  
    // 联系方式输入
    callOrVx(e) {
      this.setData({
        callOrVx: e.detail.value
      });
    },
  
    // 切换联系方式类型（微信/电话）
    callOrVxIndex() {
      this.setData({
        callOrVxIndex: this.data.callOrVxIndex === 0 ? 1 : 0
      });
    },
  
    // 寻物启事-备注输入
    seekRemark(e) {
      this.setData({
        seekRemark: e.detail.value
      });
    },
  
    // 寻物启事-标题输入
    seekTitle(e) {
      this.setData({
        seekTitle: e.detail.value
      });
    },
  
    // 失物招领-备注输入
    remark(e) {
      this.setData({
        remark: e.detail.value
      });
    },
  
    // 失物招领-详细地址输入
    addRess(e) {
      this.setData({
        addRess: e.detail.value
      });
    },
  
    // 失物招领-标题输入
    title(e) {
      this.setData({
        title: e.detail.value
      });
    },
  
    // 选择物品类型（失物/寻物通用）
    thing(e) {
      const thingStr = this.data.thing[e.currentTarget.dataset.index].str;
      if (this.data.indexTitle === 0) {
        this.setData({ nowThing: thingStr });
      } else {
        this.setData({ seekNowThing: thingStr });
      }
    },
  
    // 选择物品位置（仅失物招领）
    Location(e) {
      this.setData({
        nowLocation: this.data.thingLocation[e.currentTarget.dataset.index].str
      });
    },
  
    // 切换到失物招领
    indexTitle1() {
      this.setData({ indexTitle: 0 });
    },
  
    // 切换到寻物启事
    indexTitle2() {
      this.setData({ indexTitle: 1 });
    },
  
    // 切换验证信息开启状态
    offOn() {
      this.setData({
        offOn: this.data.offOn === 0 ? 1 : 0
      });
    },
  
    /**
     * 失物招领-提交按钮（修复：增加用户信息判断+失败处理）
     */
    submitButton() {
      const { title, nowThing, addRess, nowLocation, remark, schoolId } = this.data;
      // 1. 表单校验（补充学校选择校验）
      if (!title || !nowThing || !addRess || !nowLocation || !remark || schoolId === "未选择") {
        wx.showToast({
          title: "安理社区：请完善所有信息",
          icon: "none",
          duration: 1500
        });
        return;
      }
  
      // 2. 检查用户信息是否存在
      const userinfo = wx.getStorageSync('userinfo');
      if (!userinfo || !userinfo.avatarUrl || !userinfo.nickName) {
        wx.showToast({
          title: "请先登录获取用户信息",
          icon: "none",
          duration: 1500
        });
        wx.navigateTo({ url: "../user/user" }); // 跳转到登录页
        return;
      }
  
      var that = this;
      wx.showLoading({ title: '提交中...' });
  
      // 3. 数据库提交（增加fail处理）
      const db = wx.cloud.database({ env: "cloud1-3g0xmcmo3b176eec" });
      db.collection('loseThing').add({
        data: {
          headImg: userinfo.avatarUrl,
          userName: userinfo.nickName,
          remark: remark,
          title: title,
          nowThing: nowThing,
          nowLocation: nowLocation,
          imageBase64: that.data.imageBase64,
          addRess: addRess,
          offOn: that.data.offOn,
          upshot: "认领中",
          schoolId: schoolId,
          createTime: db.serverDate() // 新增服务器时间（便于后续排序）
        },
        success: function () {
          wx.hideLoading();
          wx.showModal({
            title: "提交成功",
            content: "感谢您的拾金不昧！",
            confirmText: "确定",
            confirmColor: "#576B95",
            complete: function () {
              that.clearForm(); // 清空表单
              wx.reLaunch({ url: "../index/index" });
            }
          });
        },
        fail: function (err) {
          wx.hideLoading();
          wx.showToast({
            title: "提交失败，请重试",
            icon: "none",
            duration: 1500
          });
          console.error("失物招领提交失败：", err); // 打印错误日志便于调试
        }
      });
    },
  
    /**
     * 寻物启事-提交按钮（修复：图片大小判断+失败处理）
     */
    seekSubmitButton() {
      const { seekNowThing, seekRemark, seekTitle, callOrVx, schoolId } = this.data;
      // 1. 表单校验
      if (!seekNowThing || !seekRemark || !seekTitle || !callOrVx || schoolId === "未选择") {
        wx.showToast({
          title: "安理社区：请完善所有信息",
          icon: "none",
          duration: 1500
        });
        return;
      }
  
      // 2. 检查用户信息
      const userinfo = wx.getStorageSync('userinfo');
      if (!userinfo || !userinfo.avatarUrl || !userinfo.nickName) {
        wx.showToast({
          title: "请先登录获取用户信息",
          icon: "none",
          duration: 1500
        });
        wx.navigateTo({ url: "../user/user" });
        return;
      }
  
      var that = this;
      wx.showLoading({ title: '提交中...' });
  
      // 3. 数据库提交（增加fail处理）
      const db = wx.cloud.database({ env: "cloud1-3g0xmcmo3b176eec" });
      db.collection('seekThing').add({
        data: {
          headImg: userinfo.avatarUrl,
          userName: userinfo.nickName,
          seekNowThing: seekNowThing,
          seekRemark: seekRemark,
          seekTitle: seekTitle,
          callOrVx: that.data.callOrVxIndex === 0 ? `微信：${callOrVx}` : `电话：${callOrVx}`,
          seekImageBase64: that.data.seekImageBase64,
          upshot: "丢失",
          schoolId: schoolId,
          createTime: db.serverDate() // 新增服务器时间
        },
        success: function () {
          wx.hideLoading();
          wx.showModal({
            title: "提交成功",
            content: "请将小程序分享给其他人，加快您找回物品的进度",
            confirmText: "确定",
            confirmColor: "#576B95",
            complete: function () {
              that.clearForm(); // 清空表单
              wx.reLaunch({ url: "../index/index" });
            }
          });
        },
        fail: function (err) {
          wx.hideLoading();
          wx.showToast({
            title: "提交失败，请重试",
            icon: "none",
            duration: 1500
          });
          console.error("寻物启事提交失败：", err);
        }
      });
    },
  
    /**
     * 失物招领-上传图片（逻辑保持不变，仅优化注释）
     */
    uploadimg: function () {
      var that = this;
      wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album'],
        success: function (res) {
          wx.getFileSystemManager().readFile({
            filePath: res.tempFilePaths[0],
            encoding: 'base64',
            success: res1 => {
              // 图片大小限制（约600KB，1KB=1024字节，600KB≈614400字节）
              if (res1.data.length > 614400) {
                wx.showModal({
                  title: "图片太大",
                  content: "您上传的图片超过600KB，可截屏或用QQ压缩后重新上传，感谢配合！",
                  confirmText: "确定",
                  confirmColor: "#576B95"
                });
                return;
              }
              // 清除Base64中的换行符
              const imgData = res1.data.replace(/[\r\n]/g, '');
              that.setData({
                imageBase64: imgData,
                img: res.tempFilePaths // 前台预览图片
              });
            }
          });
        }
      });
    },
  
    /**
     * 寻物启事-上传图片（修复：增加图片大小判断+调整逻辑顺序）
     */
    seekUploadimg: function () {
      var that = this;
      wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['camera', 'album'], // 增加相册选择，更灵活
        success: function (res) {
          wx.getFileSystemManager().readFile({
            filePath: res.tempFilePaths[0],
            encoding: 'base64',
            success: res1 => {
              // 新增图片大小限制（与失物招领一致）
              if (res1.data.length > 614400) {
                wx.showModal({
                  title: "图片太大",
                  content: "您上传的图片超过600KB，可截屏或用QQ压缩后重新上传，感谢配合！",
                  confirmText: "确定",
                  confirmColor: "#576B95"
                });
                return;
              }
              // 先处理Base64，再设置预览图片（逻辑顺序修复）
              const imgData = res1.data.replace(/[\r\n]/g, '');
              that.setData({
                seekImageBase64: imgData,
                seekImg: res.tempFilePaths // 前台预览图片
              });
            }
          });
        }
      });
    },
  
    /**
     * 新增：清空表单数据（避免重复提交）
     */
    clearForm() {
      this.setData({
        // 失物招领表单
        imageBase64: "",
        addRess: "",
        img: "",
        remark: "",
        nowLocation: "",
        title: "",
        nowThing: "",
        // 寻物启事表单
        seekImageBase64: "",
        seekNowThing: "",
        seekTitle: "",
        seekRemark: "",
        callOrVx: "",
        seekImg: "",
        // 通用
        schoolId: "未选择",
        offOn: 0,
        callOrVxIndex: 0
      });
    },
  
    /**
     * 页面加载：获取openId（逻辑保持不变）
     */
    onLoad() {
      const openId = wx.getStorageSync('openId');
      if (openId && typeof openId === 'string' && openId.length > 0) {
        this.setData({ openid: openId });
      } else {
        this.setData({ openid: null });
        console.log('未找到有效的openId');
      }
    }
  });