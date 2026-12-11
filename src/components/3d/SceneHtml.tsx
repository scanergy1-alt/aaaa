import { createContext, useContext, type ComponentProps, type RefObject } from 'react';
import { Html } from '@react-three/drei';

/**
 * Stable DOM layer (owned by <Stage>) that all in-scene HTML labels are portalled into.
 * Without it, drei's <Html> attaches to R3F's internal container, which can already be
 * detached when a scene unmounts during section navigation ("removeChild" errors).
 */
export const HtmlLayerContext = createContext<RefObject<HTMLDivElement | null> | null>(null);

export function SceneHtml(props: ComponentProps<typeof Html>) {
  const layer = useContext(HtmlLayerContext);
  return <Html {...props} portal={layer?.current ? (layer as RefObject<HTMLElement>) : undefined} />;
}
