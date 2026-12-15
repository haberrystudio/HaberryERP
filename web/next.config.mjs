import { fileURLToPath } from 'node:url'
export default {
  turbopack:{root:fileURLToPath(new URL('../',import.meta.url))},
  async rewrites(){
    return [{source:'/api/:path*',destination:(process.env.API_ORIGIN||'http://127.0.0.1:4000')+'/api/:path*'}]
  }
}
