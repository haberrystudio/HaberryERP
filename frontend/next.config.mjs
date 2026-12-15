import { fileURLToPath } from 'node:url'
export default {
  ...(process.env.CONTAINER_BUILD==='1'?{
    output:'standalone',
    outputFileTracingRoot:fileURLToPath(new URL('../',import.meta.url))
  }:{}),
  turbopack:{root:fileURLToPath(new URL('../',import.meta.url))},
  async rewrites(){
    return [{source:'/api/:path*',destination:(process.env.API_ORIGIN||'http://127.0.0.1:4000')+'/api/:path*'}]
  }
}
