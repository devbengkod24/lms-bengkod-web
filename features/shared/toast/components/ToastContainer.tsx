"use client";

import { RiCloseLine } from "@remixicon/react";
import { ToastContainer as Container, type ToastContainerProps } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import styles from "./ToastContainer.module.css";

export function ToastContainer(props: ToastContainerProps) {
  return (
    <Container
      className={styles.stack}
      closeButton={({ closeToast }) => (
        <button
          type="button"
          aria-label="Tutup notifikasi"
          className={styles.close}
          onClick={(event) => {
            event.stopPropagation();
            closeToast(event);
          }}
        >
          <RiCloseLine size={18} aria-hidden="true" />
        </button>
      )}
      {...props}
    />
  );
}
