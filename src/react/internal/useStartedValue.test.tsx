import { renderHook } from "@testing-library/react";
import React from "react";
import { useStartedValue } from "./useStartedValue";

test("The latest start wins, even when it matches the render-time value", () => {
  const key = {};
  const starts = ["override", "rendered"];
  const { result } = renderHook(
    () =>
      useStartedValue(
        key,
        "rendered",
        () => starts.shift()!,
        () => {},
      ),
    { wrapper: React.StrictMode },
  );
  expect(starts).toStrictEqual([]);
  expect(result.current).toBe("rendered");
});
