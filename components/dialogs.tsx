import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Text } from '@/components/ui/text';

type ConfirmOptions = { title: string; message?: string; confirmLabel?: string; destructive?: boolean };

type Dialogs = {
  confirm: (opts: ConfirmOptions) => Promise<boolean>;
  toast: (message: string) => void;
};

const DialogContext = createContext<Dialogs | null>(null);

/** App-wide confirm (shadcn AlertDialog) and a small toast. */
export function DialogProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const [pending, setPending] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const confirm = useCallback(
    (opts: ConfirmOptions) => new Promise<boolean>((resolve) => setPending({ ...opts, resolve })),
    [],
  );

  const toast = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(null), 2400);
  }, []);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const close = (result: boolean) => {
    pending?.resolve(result);
    setPending(null);
  };

  return (
    <DialogContext.Provider value={{ confirm, toast }}>
      {children}
      <AlertDialog open={!!pending} onOpenChange={(open) => { if (!open) close(false); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pending?.title}</AlertDialogTitle>
            {pending?.message ? <AlertDialogDescription>{pending.message}</AlertDialogDescription> : null}
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onPress={() => close(false)}>
              <Text>Cancel</Text>
            </AlertDialogCancel>
            <AlertDialogAction variant={pending?.destructive ? 'destructive' : 'default'} onPress={() => close(true)}>
              <Text>{pending?.confirmLabel ?? 'Continue'}</Text>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {message ? (
        <View pointerEvents="none" className="absolute left-4 right-4 items-center" style={{ bottom: insets.bottom + 24 }}>
          <View className="bg-popover border-border max-w-md flex-row rounded-lg border px-4 py-3 shadow-lg shadow-black/10">
            <Text className="text-popover-foreground text-sm font-medium">{message}</Text>
          </View>
        </View>
      ) : null}
    </DialogContext.Provider>
  );
}

export function useDialogs() {
  const ctx = useContext(DialogContext);
  if (!ctx) throw new Error('useDialogs must be used inside DialogProvider');
  return ctx;
}
