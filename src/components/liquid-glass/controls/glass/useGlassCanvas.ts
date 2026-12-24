'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { useLiquidGlassEnabled } from '../../glass-layer'
import type { GlassViewHandle, GlassViewSpec, GlassViewStats } from './runtime'

/**
 * Registers a canvas with the shared glass renderer. The spec is read fresh every
 * frame, so callers keep animation state in refs and simply return a new spec.
 *
 * `failed`: the glass cannot be drawn (no WebGL2, or its context was lost and has not come
 * back). The control then hides its canvas and shows a plain CSS look in its place.
 */
export function useGlassCanvas(spec: GlassViewSpec) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const specRef = useRef(spec)
  specRef.current = spec
  const handle = useRef<GlassViewHandle | null>(null)
  const liquidActive = useLiquidGlassEnabled()
  const [failed, setFailed] = useState(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !liquidActive) {
      setFailed(true)
      return
    }
    let disposed = false
    // 保持 CSS 控件可见直到异步 chunk 与 WebGL2 视图真正创建就绪，避免切换主题瞬间出现空白控件
    import('./runtime')
      .then(({ getGlassRuntime }) => getGlassRuntime())
      .then((runtime) => runtime.createView(canvas, () => specRef.current, (gone) => !disposed && setFailed(gone)))
      .then((view) => {
        if (disposed) view.dispose()
        else {
          handle.current = view
          setFailed(false)
        }
      })
      .catch((error) => {
        console.warn('Liquid glass renderer unavailable', error)
        if (!disposed) setFailed(true)
      })
    return () => {
      disposed = true
      handle.current?.dispose()
      handle.current = null
    }
  }, [liquidActive])

  // Any React render (new props, theme, size) repaints once.
  useEffect(() => {
    handle.current?.invalidate()
  })

  const invalidate = useCallback(() => handle.current?.invalidate(), [])
  /** Running totals of GPU passes for this canvas (zero until the renderer is up). */
  const stats = useCallback((): GlassViewStats => handle.current?.stats() ?? { renders: 0, ms: 0 }, [])
  return { canvasRef, invalidate, stats, failed }
}
