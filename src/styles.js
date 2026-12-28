export const PLUGIN_CSS = `
.dshpuml-card,.dshpuml-workbench{box-sizing:border-box;color:var(--dsw-alias-label-primary);font-family:var(--dsw-font-family,system-ui,sans-serif);font-size:13px;line-height:1.5;min-width:0;max-width:100%;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);overflow:hidden}
.dshpuml-card *,.dshpuml-workbench *{box-sizing:border-box}
.dshpuml-toolbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dshpuml-title{display:inline-flex;align-items:center;gap:7px;min-width:0;font-weight:500}
.dshpuml-title svg{flex:none;color:var(--dsw-alias-label-secondary)}
.dshpuml-actions{display:flex;align-items:center;gap:3px;flex-wrap:wrap;min-width:0}
.dshpuml-button{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:1.4;min-height:28px;min-width:28px;padding:4px 6px;cursor:pointer;white-space:nowrap}
.dshpuml-button:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dshpuml-button[aria-pressed=true]{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-border-l1)}
.dshpuml-button:disabled{opacity:.4;cursor:default}
.dshpuml-button:focus-visible,.dshpuml-stage:focus-visible,.dshpuml-source:focus-visible,.dshpuml-editor:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshpuml-separator{height:16px;width:1px;background:var(--dsw-alias-border-l1);margin:0 3px}
.dshpuml-zoom-label{font-variant-numeric:tabular-nums;font-size:11px;color:var(--dsw-alias-label-secondary);min-width:39px;text-align:center}
.dshpuml-stage{padding:16px;overflow:auto;max-height:min(65vh,700px);background:var(--dsw-alias-bg-base);overscroll-behavior:contain;scrollbar-width:thin}
.dshpuml-canvas{min-width:100%;width:max-content;display:flex;justify-content:center;align-items:flex-start;min-height:100px}
.dshpuml-image-host{flex:none;line-height:0}
.dshpuml-image{display:block;max-width:none;user-select:none;-webkit-user-drag:none}
.dshpuml-source{margin:0;padding:14px 16px;max-height:480px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;line-height:1.6}
.dshpuml-state{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:130px;padding:20px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-base);text-align:center}
.dshpuml-progress{width:min(220px,80%);height:4px;accent-color:var(--dsw-alias-brand-primary)}
.dshpuml-notice{padding:6px 12px;color:var(--dsw-alias-label-secondary);font-size:12px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dshpuml-error{padding:12px 14px;color:var(--dsw-alias-state-error-primary);overflow-wrap:anywhere}
.dshpuml-error-title{display:flex;align-items:center;gap:6px;font-weight:500}
.dshpuml-error-detail{margin:8px 0;max-height:180px;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11px;color:var(--dsw-alias-label-secondary)}
.dshpuml-error-hint{margin:8px 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dshpuml-lightbox{position:fixed;inset:20px;z-index:10000;display:flex;flex-direction:column;overflow:hidden;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;box-shadow:0 0 0 2px var(--dsw-alias-border-l1)}
.dshpuml-lightbox-header{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 16px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dshpuml-lightbox .dshpuml-stage{flex:1;min-height:0;max-height:none}
.dshpuml-lightbox .dshpuml-source{flex:1;min-height:0;max-height:none}
.dshpuml-expanded-notice{min-height:90px}
.dshpuml-workbench{border:0;border-radius:0;background:transparent;display:flex;flex-direction:column;gap:12px;padding:14px;height:100%;min-height:0;overflow:auto}
.dshpuml-workbench-header{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dshpuml-workbench h3{font-size:15px;font-weight:600;margin:0}
.dshpuml-workbench-description{color:var(--dsw-alias-label-secondary);margin:4px 0 0;font-size:12px}
.dshpuml-editor-label{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:8px 0 5px;font-size:12px;color:var(--dsw-alias-label-secondary)}
.dshpuml-sample-select{appearance:auto;max-width:100%;font:inherit;font-size:12px;color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:6px;padding:4px 6px}
.dshpuml-editor{display:block;width:100%;min-height:220px;resize:vertical;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:12px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:12px;line-height:1.6;tab-size:2}
.dshpuml-editor-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin:6px 0}
.dshpuml-primary{color:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.dshpuml-runtime{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;color:var(--dsw-alias-label-secondary);font-size:11px}
.dshpuml-runtime-status{display:flex;align-items:center;gap:5px}
.dshpuml-runtime-status[data-state=ready] svg{color:var(--dsw-alias-state-success-primary)}
.dshpuml-privacy{margin:0;font-size:11px;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.dshpuml-document-fence{margin:12px 0;min-width:0}
.dshpuml-document-notice{padding:8px 10px;color:var(--dsw-alias-state-error-primary);border:1px solid var(--dsw-alias-border-l1);border-radius:7px;font-size:12px}
.dshpuml-view-controls{display:flex;align-items:center;justify-content:flex-end;gap:4px;padding:5px 10px;border-top:1px solid var(--dsw-alias-border-l1)}
.dshpuml-lightbox .dshpuml-viewport{display:flex;flex-direction:column;min-height:0;flex:1}
@media(max-width:640px){.dshpuml-toolbar{align-items:flex-start}.dshpuml-actions{gap:1px}.dshpuml-button-text{display:none}.dshpuml-lightbox{inset:8px}.dshpuml-lightbox-header{padding:8px}.dshpuml-workbench{padding:10px}.dshpuml-editor{min-height:180px}}
`
