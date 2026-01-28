declare global {
  interface MessageEvent<T = any> {
    data: T;
  }
}
type PlainType = number | string | boolean | null | undefined;
type PlainObject = { [key: string]: PlainType | PlainObject };
type MessageListener = (data: any) => void;

export interface MessageData {
  type: string;
  [k: string]: PlainType | PlainObject;
}
type MessageDataOfType<D extends MessageData, T extends string> = Prettify<
  OmitSignatureKey<Extract<D, { type: T }>>
>;

export const getIpc = <S extends MessageData, R extends MessageData>(
  postMessage: (data: MessageData) => void | Thenable<boolean>,
  onMessage: (listener: (data: MessageData) => void) => void,
) => {
  const listeners: Record<string, MessageListener[]> = {};
  return {
    send: <T extends S["type"]>(data: { type: T } & MessageDataOfType<S, T>) => {
      postMessage(data);
    },
    listen: <T extends R["type"]>(type: T, callback: (data: MessageDataOfType<R, T>) => void) => {
      if (Object.keys(listeners).length === 0) {
        onMessage(data => {
          const cbs = listeners[data.type];
          if (cbs) {
            for (const cb of cbs) {
              cb(data);
            }
          }
        });
      }
      const ls = listeners[type];
      if (ls) {
        ls.push(callback);
      } else {
        listeners[type] = [callback];
      }
    },
    dispose: (type: string, listener?: MessageListener) => {
      if (!listener) {
        delete listeners[type];
      } else {
        const filter = listeners[type]?.filter(cb => cb !== listener);
        if (filter) {
          listeners[type] = filter;
        }
      }
    },
  };
};
