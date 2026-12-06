export interface WebGLCapabilityReport {
  supported: boolean;
  isSoftwareRenderer: boolean;
  rendererName: string;
}

let cachedCapability: WebGLCapabilityReport | null = null;

/**
 * Detects WebGL availability and checks if the GPU renderer is a software fallback
 * (SwiftShader, llvmpipe, softpipe, Basic Render) so the 3D engine can scale rendering cost.
 */
export function detectWebGLCapability(): WebGLCapabilityReport {
  if (cachedCapability) {
    return cachedCapability;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {
      supported: false,
      isSoftwareRenderer: true,
      rendererName: 'SSR',
    };
  }

  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      cachedCapability = {
        supported: false,
        isSoftwareRenderer: true,
        rendererName: 'Unavailable',
      };
      return cachedCapability;
    }

    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const param = debugExt ? debugExt.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(param) || 'Standard WebGL');

    // Free the probe context immediately
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareRenderer = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(
      rendererName
    );

    cachedCapability = {
      supported: true,
      isSoftwareRenderer,
      rendererName,
    };
    return cachedCapability;
  } catch {
    cachedCapability = {
      supported: false,
      isSoftwareRenderer: true,
      rendererName: 'Error',
    };
    return cachedCapability;
  }
}
