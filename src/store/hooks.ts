import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from './index';

/**
 * Typed wrappers around react-redux hooks. Use these everywhere instead of
 * the plain hooks so `state` and `dispatch` are fully typed (including
 * thunks) without per-call-site annotations.
 */
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
