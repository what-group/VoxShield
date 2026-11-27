"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@ui-sdk/react/avatar"
import { createParts } from "@ui-sdk/react/primitive"
import * as React from "react"

import { aspectRatio } from "@workspace/ui/components/voxshield/core/aspect-ratio-core"
import { cn } from "@workspace/ui/lib/utils"

function withClass<C>(className: C, ...base: string[]): C {
  return (typeof className === "function"
    ? (state: unknown) => cn(...base, (className as (state: unknown) => string | undefined)(state))
    : cn(...base, className as string | undefined)) as C
}

const { Root: AspectRatioRoot } = createParts(aspectRatio, { root: "div" })

function AspectRatio({ className, ...props }: React.ComponentProps<typeof AspectRatioRoot>) {
  return (
    <AspectRatioRoot
      className={withClass(className, "relative transition-[aspect-ratio] duration-[calc(620ms*var(--vs-speed,1))] ease-spring motion-reduce:transition-none")}
      {...props}
    />
  )
}

type AvatarProps = React.ComponentProps<typeof Avatar>

function AspectRatioImage({
  src,
  alt = "",
  className,
  children,
  onLoadingStatusChange,
  ...props
}: Omit<React.ComponentProps<typeof AvatarImage>, "children"> & {
  children?: React.ReactNode
  onLoadingStatusChange?: AvatarProps["onLoadingStatusChange"]
}) {
  return (
    <Avatar
      key={typeof src === "string" ? src : undefined}
      onLoadingStatusChange={onLoadingStatusChange}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      className="absolute inset-0 block overflow-hidden"
    >
      <AvatarImage
        src={src}
        alt={alt}
        className={withClass(className, "absolute inset-0 size-full object-cover",
          "[transition:opacity_calc(460ms*var(--vs-speed,1))_var(--ease-house),filter_calc(760ms*var(--vs-speed,1))_var(--ease-house),scale_calc(900ms*var(--vs-speed,1))_var(--ease-spring),translate_calc(900ms*var(--vs-speed,1))_var(--ease-spring)]",
          "not-data-[loading-status=loaded]:translate-y-[calc(0.5rem*var(--vs-flourish,1))] not-data-[loading-status=loaded]:scale-[calc(1+0.08*var(--vs-flourish,1))] not-data-[loading-status=loaded]:opacity-0 not-data-[loading-status=loaded]:blur-[calc(18px*var(--vs-flourish,1))]",
          "starting:translate-y-[calc(0.5rem*var(--vs-flourish,1))] starting:scale-[calc(1+0.08*var(--vs-flourish,1))] starting:opacity-0 starting:blur-[calc(18px*var(--vs-flourish,1))]",
          "motion-reduce:transition-none!")}
        {...props}
      />
      {children !== undefined && <AvatarFallback className="absolute inset-0 block">{children}</AvatarFallback>}
    </Avatar>
  )
}

export { AspectRatio, AspectRatioImage }
