const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event, context) => {
  try {
    // 创建业务所需集合
    await db.createCollection('user')       // 用户集合
    await db.createCollection('loseThing') // 失物招领集合
    await db.createCollection('announcement') // 公告集合
    // 可选：插入初始数据（自动生成字段）
    await db.collection('user').add({
      data: {
        userName: '初始用户',
        headImg: '',
        createTime: new Date()
      }
    })
    return { success: true }
  } catch (e) {
    // 集合已存在时不影响，视为成功
    return { success: true }
  }
}