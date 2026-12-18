import { forwardRef, useImperativeHandle, useRef } from 'react'
/* Block sizes: leave null until the client confirms them; the scene then shows the name only (e.g. length: '300 mm'). */
const blockSize = { length: null, width: null, thickness: null }

const CALLOUTS = [
  ['face', 'Slate-textured face', 'Fine, broken relief across the whole surface'],
  ['joint', 'Scored T-joint', 'One block reads as three pieces'],
  ['edge', 'Bevelled edge', 'A clean shadow line at every joint'],
  ['body', 'Solid concrete body', null],
]
const DIMS = [['length', 'Length'], ['width', 'Width'], ['thickness', 'Thickness']]

export const AnnotationLayer = forwardRef(function AnnotationLayer(_, ref) {
  const root = useRef()
  const nodes = useRef({})
  useImperativeHandle(ref, () => ({ get root() { return root.current }, ...nodes.current }), [])
  const set = (id, k) => (el) => { (nodes.current[id] ??= {})[k] = el }
  return (
    <div className="ann" ref={root} aria-hidden="true">
      <svg>
        {CALLOUTS.map(([id]) => (
          <g key={id}><path ref={set(id, 'path')} /><circle ref={set(id, 'dot')} r="0" /></g>
        ))}
        {DIMS.map(([id]) => <path key={id} ref={set(id, 'path')} />)}
      </svg>
      {CALLOUTS.map(([id, name, note]) => (
        <div className="ann__label" key={id} ref={set(id, 'label')}><b>{name}</b>{note && <span>{note}</span>}</div>
      ))}
      {DIMS.map(([id, name]) => (
        <div className="ann__label ann__label--dim" key={id} ref={set(id, 'label')}><b>{name}</b>{blockSize[id] && <span>{blockSize[id]}</span>}</div>
      ))}
    </div>
  )
})
