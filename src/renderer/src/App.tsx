import electronLogo from './assets/electron.svg'
import { Button } from './components/ui/button'
import Versions from './components/Versions'

function App(): React.JSX.Element {
  const ipcHandle = (): void => window.electron.ipcRenderer.send('ping')

  return (
    <>
      <img alt="logo" className="logo" src={electronLogo} />
      <div className="creator">Powered by electron-vite</div>
      <div className="text">
        Build an Electron app with <span className="react">React</span>
        &nbsp;and <span className="ts">TypeScript</span>
      </div>
      <p className="tip">
        Please try pressing <code>F12</code> to open the devTool
      </p>
      <div className="actions">
        <div className="action">
          <Button asChild variant="secondary">
            <a href="https://electron-vite.org/" target="_blank" rel="noreferrer noopener">
              Documentation
            </a>
          </Button>
        </div>
        <div className="action">
          <Button onClick={ipcHandle}>Send IPC</Button>
        </div>
        <div className="action">
          <Button variant="outline" asChild>
            <a href="https://ui.shadcn.com/" target="_blank" rel="noreferrer noopener">
              shadcn/ui
            </a>
          </Button>
        </div>
      </div>
      <div className="shadcn-card">
        <div className="shadcn-card-title">shadcn/ui is ready</div>
        <p className="shadcn-card-description">
          Tailwind CSS v4 tokens and generated components are available in the renderer.
        </p>
        <div className="shadcn-card-actions">
          <Button size="sm" variant="ghost">
            Documentation
          </Button>
          <Button size="sm" variant="destructive">
            Destructive
          </Button>
        </div>
      </div>
      <Versions></Versions>
    </>
  )
}

export default App
