import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

const scrollPositions = new Map<string, number>();

export function useScrollRestoration(ready: boolean) {
    const { key, state } = useLocation();
    const navigationType = useNavigationType();
    const scrollToGridItemPk = state?.scrollToGridItemPk;

    const restoration = useRef({
        key,
        restored: false,
    });

    useLayoutEffect(() => {
        if (restoration.current.key !== key) {
            restoration.current = {
                key,
                restored: false,
            };
        }

        if (!ready) {
            return;
        }

        if (!restoration.current.restored) {
            const scrollPosition = navigationType === "POP" ? scrollPositions.get(key) : undefined;

            if (scrollPosition !== undefined) {
                window.scrollTo({
                    top: scrollPosition,
                    behavior: "instant",
                });
            } else if (Number.isSafeInteger(scrollToGridItemPk)) {
                document.querySelector(`[data-grid-item-pk="${scrollToGridItemPk}"]`)?.scrollIntoView({
                    behavior: "instant",
                    block: "center",
                    inline: "nearest",
                });
            }

            restoration.current.restored = true;
        }

        const saveScrollPosition = () => {
            scrollPositions.set(key, window.scrollY);
        };

        saveScrollPosition();

        window.addEventListener("scroll", saveScrollPosition, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", saveScrollPosition);
        };
    }, [key, navigationType, ready, scrollToGridItemPk]);
}
