import { useId, useLayoutEffect, useRef } from "react";
import type { Entry } from "@/search";
import { EventDetails } from "./EventDetails";
import styles from "./EventModal.module.css";

export function EventModal({
  event,
  organizationName,
  onBeforeOpen,
  onClose,
  onViewOrganization,
}: {
  event: NonNullable<Entry["event"]>;
  organizationName: string;
  onBeforeOpen?: () => void;
  onClose: () => void;
  onViewOrganization?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);
  const titleId = useId();

  useLayoutEffect(() => {
    const element = dialog.current;
    if (!element || element.open) return;

    // Let the router finish its initial scroll before positioning the page.
    const frame = requestAnimationFrame(() => {
      onBeforeOpen?.();
      element.showModal();
      element.scrollTop = 0;
    });
    return () => cancelAnimationFrame(frame);
  }, [onBeforeOpen]);

  return (
    <dialog
      ref={dialog}
      className={styles.dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(e) => {
        pressedBackdrop.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (pressedBackdrop.current && e.target === e.currentTarget) {
          e.currentTarget.close();
        }
        pressedBackdrop.current = false;
      }}
    >
      <EventDetails
        event={event}
        organizationName={organizationName}
        titleId={titleId}
        onClose={() => dialog.current?.close()}
        onViewOrganization={
          onViewOrganization
            ? () => {
                dialog.current?.close();
                onViewOrganization();
              }
            : undefined
        }
      />
    </dialog>
  );
}
