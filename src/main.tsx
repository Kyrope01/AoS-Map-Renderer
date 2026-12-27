import {Component, type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class ErrorBoundary extends Component<{children: ReactNode}, {message: string | null}> {
  state = {message: null as string | null};

  static getDerivedStateFromError(error: unknown) {
    return {message: error instanceof Error ? error.message : String(error)};
  }

  render() {
    if (this.state.message !== null) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-[#14171D] text-[#F3F1EC] p-6">
          <div className="max-w-md text-center space-y-2">
            <h1 className="font-display text-lg font-semibold">Viewport failed to start</h1>
            <p className="text-sm text-[#9DA3AE]">
              The 3D viewport could not be initialised. Reload the page to try again.
            </p>
            <p className="text-xs text-[#7D8696] font-mono-tabular break-words">{this.state.message}</p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function supportsWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const root = createRoot(document.getElementById('root')!);
if (!supportsWebGL2()) {
  root.render(
    <div className="w-full h-full flex items-center justify-center bg-[#14171D] text-[#F3F1EC] p-6">
      <div className="max-w-md text-center space-y-2">
        <h1 className="font-display text-lg font-semibold">WebGL 2 is required</h1>
        <p className="text-sm text-[#9DA3AE]">
          KV6 &amp; VXL Voxel Studio needs a browser and device with WebGL 2 enabled.
          Please update your browser or enable hardware acceleration and reload.
        </p>
      </div>
    </div>,
  );
} else {
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>,
  );
}
