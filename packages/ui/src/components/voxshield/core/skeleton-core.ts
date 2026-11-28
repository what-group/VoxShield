import { definePrimitive } from "@ui-sdk/core"

type SkeletonOptions = {
  shimmer?: boolean
}

const skeleton = definePrimitive({
  name: "skeleton",
  options: { shimmer: "boolean" },
  state: (options: SkeletonOptions) => ({ shimmer: options.shimmer ?? true }),
  sync: (options) => ({ shimmer: options.shimmer ?? true }),
  controlled: ["shimmer"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { shimmer: boolean }>({
      state: (state) => ({ shimmer: state.shimmer }),
      attrs: (state) => ({ "aria-hidden": "true", "data-shimmer": state.shimmer ? "" : undefined }),
    }),
  }),
  agent: { actions: [] },
})

type SkeletonSwapOptions = {
  loading?: boolean
}

const skeletonSwap = definePrimitive({
  name: "skeleton-swap",
  options: { loading: "boolean" },
  state: (options: SkeletonSwapOptions) => ({ loading: options.loading ?? false }),
  sync: (options) => ({ loading: options.loading ?? false }),
  controlled: ["loading"],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<object, { loading: boolean }>({
      state: (state) => ({ loading: state.loading }),
      attrs: (state) => ({
        "data-loading": state.loading ? "" : undefined,
        "aria-busy": state.loading ? "true" : undefined,
      }),
    }),
    fallback: slot<object, { loading: boolean }>({
      state: (state) => ({ loading: state.loading }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-loading": state.loading ? "" : undefined,
        inert: state.loading ? undefined : "",
      }),
    }),
    content: slot<object, { loading: boolean }>({
      state: (state) => ({ loading: state.loading }),
      attrs: (state) => ({
        "aria-hidden": state.loading ? "true" : undefined,
        "data-loading": state.loading ? "" : undefined,
        inert: state.loading ? "" : undefined,
      }),
    }),
  }),
  agent: { actions: [] },
})

export { skeleton, skeletonSwap, type SkeletonOptions, type SkeletonSwapOptions }
