import { mountTopology } from './iso.js';
import { mountStack } from './stack.js';
import { mountEncap } from './encap.js';
import { mountSubnet } from './subnet.js';
import { mountSequence } from './sequence.js';

/** Mounts one declarative scene into `container` and returns { update(t), duration, animated }. */
export function mountScene(container, scene) {
  const spec = typeof scene === 'string' ? { type: scene } : (scene || { type: 'topology', nodes: [] });
  const type = spec.type || 'topology';
  switch (type) {
    case 'topology': return mountTopology(container, spec);
    case 'stack': return mountStack(container, spec);
    case 'encap': return mountEncap(container, spec);
    case 'subnet': return mountSubnet(container, spec);
    case 'sequence': return mountSequence(container, spec);
    default: return mountTopology(container, spec);
  }
}
