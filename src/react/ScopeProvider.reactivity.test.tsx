import { act, render } from "@testing-library/react";
import React, { useState } from "react";
import { createLifecycleUtils } from "../shared/testing/lifecycle";
import {
  ScopeProvider,
  createScope,
  molecule,
  use,
  useMolecule,
  useScopes,
} from "./";

const TestCope = createScope<{ number?: number }>({});

const lifecycle = createLifecycleUtils();
const TestMol = molecule(() => {
  const scope = use(TestCope);
  // console.log(scope.number); //In the first case, there is no change, and in the second case, the value from one timing ago is output.
  lifecycle.connect(scope.number);
  return { scope };
});

const useTestMol = () => {
  const mol = useMolecule(TestMol);
  const number = mol.scope.number;

  return { number };
};

const Test = () => {
  const { number } = useTestMol();
  return <div>{number}</div>;
};

const TestList = () => {
  const [testList, setTestList] = useState([1, 2, 3, 4, 5]);

  const handleClick = () => {
    setTestList((list) => list.map((l) => l + 1));
  };

  return (
    <>
      <button onClick={handleClick}>Increment</button>
      {testList.map((number, index) => (
        <ScopeProvider key={index} scope={TestCope} value={{ number }}>
          <Test />
        </ScopeProvider>
      ))}
    </>
  );
};

test("Is reactive to changes in ScopeProvider", async () => {
  lifecycle.expectUncalled();

  const screen = render(<TestList />);

  expect(lifecycle.executions.mock.calls).toStrictEqual([
    // Before increment
    [1],
    [2],
    [3],
    [4],
    [5],
  ]);

  const btn = await screen.findByText("Increment");

  act(() => {
    btn.click();
  });

  expect(lifecycle.executions.mock.calls).toStrictEqual([
    // Before increment
    [1],
    [2],
    [3],
    [4],
    [5],
    // After increment
    [2],
    [3],
    [4],
    [5],
    [6],
  ]);

  act(() => {
    btn.click();
  });

  expect(lifecycle.executions.mock.calls).toStrictEqual([
    // Before increment
    [1],
    [2],
    [3],
    [4],
    [5],
    // After increment 1
    [2],
    [3],
    [4],
    [5],
    [6],
    // After increment 2
    [3],
    [4],
    [5],
    [6],
    [7],
  ]);
});

describe("Render counts", () => {
  const NumberScope = createScope(0);
  const NumberMol = molecule(() => use(NumberScope));
  const rendered = vi.fn();
  const Display = () => {
    rendered(useMolecule(NumberMol));
    return null;
  };
  let setValue: (v: number) => void;
  const App = () => {
    const [value, set] = useState(1);
    setValue = set;
    return (
      <ScopeProvider scope={NumberScope} value={value}>
        <Display />
      </ScopeProvider>
    );
  };

  beforeEach(() => rendered.mockReset());

  test("Mounting under a ScopeProvider renders consumers once", () => {
    render(<App />);
    expect(rendered.mock.calls).toStrictEqual([[1]]);
  });

  test("Changing a ScopeProvider value never renders the stale value", () => {
    render(<App />);
    rendered.mockReset();
    act(() => setValue(2));
    expect(rendered.mock.calls).toStrictEqual([[2]]);
  });
});

test("Consumers mounted together share one tuple per scope value", () => {
  const SharedScope = createScope(0);
  const seen: unknown[] = [];
  const Consumer = ({ slot }: { slot: number }) => {
    const tuples = useScopes({ withScope: [SharedScope, 1] });
    seen[slot] = tuples.find(([scope]) => scope === SharedScope);
    return null;
  };
  render(
    <>
      <Consumer slot={0} />
      <Consumer slot={1} />
    </>,
  );
  expect(seen[1]).toBe(seen[0]);
});
