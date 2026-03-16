// pages/index/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    arr: [],
    movies: [
      {
        url: '../../images/Rotating/news.png'
      },
      {
        url: '../../images/Rotating/1.jpg'
      },
      {
        url: '../../images/Rotating/2.jpg'
      },
      {
        url: '../../images/Rotating/5.png'
      }
      
       
      
    ],
  },

  async onLoad() {
    var that = this;
    const db = wx.cloud.database({ // 链接数据表
      env: "cloud1-3g0xmcmo3b176eec"
    });
    db.collection('announcement').where({}).get({
      success: function (res) {
        let all = []
        // res.data 包含该记录的数据
        for (let i = 0; i < 3; i++) {
          all.push(res.data[i])
        }
        that.setData({
          arr: all,
        })
      }
    })
  },

  navigator() {
    wx.reLaunch({
      url: "../hall/hall"
    })
  }
})