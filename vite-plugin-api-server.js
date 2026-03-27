import { startApiServer } from './server/api.js'

export function apiServerPlugin() {
  let apiServer = null

  return {
    name: 'vite-plugin-api-server',
    apply: 'serve', // 仅在开发模式应用

    configureServer(server) {
      // 在Vite服务器启动后启动API服务器
      server.httpServer.once('listening', () => {
        startApiServer().then((serverInstance) => {
          apiServer = serverInstance
        })
      })
    },

    // 在Vite服务器关闭时关闭API服务器
    closeServer() {
      if (apiServer) {
        apiServer.close(() => {
          console.log('API服务器已关闭')
        })
      }
    }
  }
}
