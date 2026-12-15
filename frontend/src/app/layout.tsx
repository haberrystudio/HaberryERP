import './style.css'
export const metadata={title:'Haberry ERP · Workspace'}
export default function Layout({children}: {children: React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>
}
