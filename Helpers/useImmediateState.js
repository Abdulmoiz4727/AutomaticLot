// src/hooks/useImmediateState.js
import { useState, useRef, useEffect } from 'react';

function useImmediateState(initialValue) {
    const [state, setState] = useState(initialValue);
    const callbackRef = useRef();

    const setImmediateState = (newState, callback) => {
        setState(newState);
        callbackRef.current = callback;
    };

    useEffect(() => {
        if (callbackRef.current) {
            callbackRef.current(state);
            callbackRef.current = null; // Reset callback after calling
        }
    }, [state]);

    return [state, setImmediateState];
}

export default useImmediateState;
