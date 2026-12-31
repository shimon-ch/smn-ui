"use client";
import { useReducer } from "react";

/** 使う側が値を持ち、変えることを断ると、描き直しは起きない。要素が見せている値を戻すために使う */
export const useRedraw = (): (() => void) => useReducer((count: number) => count + 1, 0)[1];
