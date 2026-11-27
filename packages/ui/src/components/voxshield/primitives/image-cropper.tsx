"use client"

import {
  ImageCropper as ImageCropperPart,
  ImageCropperFlip as ImageCropperFlipPart,
  ImageCropperGrid as ImageCropperGridPart,
  ImageCropperHandle as ImageCropperHandlePart,
  ImageCropperImage as ImageCropperImagePart,
  ImageCropperRotate as ImageCropperRotatePart,
  ImageCropperSelection as ImageCropperSelectionPart,
} from "@ui-sdk/react/image-cropper"
import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export * from "@ui-sdk/react/image-cropper"

function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const press =
  "transition-[scale] duration-[calc(200ms*var(--vs-speed,1))] ease-pop not-disabled:active:scale-[calc(1-0.04*var(--vs-flourish,1))] motion-reduce:transition-none!"

function ImageCropper({ className, ...props }: React.ComponentProps<typeof ImageCropperPart>) {
  return <ImageCropperPart className={withClass("group/vs-cropper", className)} {...props} />
}

function ImageCropperImage({ className, ...props }: React.ComponentProps<typeof ImageCropperImagePart>) {
  return (
    <ImageCropperImagePart
      className={withClass(
        cn(
          "[transition:left_calc(560ms*var(--vs-speed,1))_var(--ease-spring),top_calc(560ms*var(--vs-speed,1))_var(--ease-spring),width_calc(560ms*var(--vs-speed,1))_var(--ease-spring),height_calc(560ms*var(--vs-speed,1))_var(--ease-spring),transform_calc(620ms*var(--vs-speed,1))_var(--ease-spring),opacity_calc(420ms*var(--vs-speed,1))_var(--ease-house),filter_calc(420ms*var(--vs-speed,1))_var(--ease-house)]",
          "data-loading:opacity-0 data-loading:blur-[calc(10px*var(--vs-flourish,1))]",
          "group-data-dragging/vs-cropper:[transition:opacity_calc(420ms*var(--vs-speed,1))_var(--ease-house),filter_calc(420ms*var(--vs-speed,1))_var(--ease-house)]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ImageCropperSelection({ className, ...props }: React.ComponentProps<typeof ImageCropperSelectionPart>) {
  return (
    <ImageCropperSelectionPart
      className={withClass(
        cn(
          "[transition:left_calc(560ms*var(--vs-speed,1))_var(--ease-spring),top_calc(560ms*var(--vs-speed,1))_var(--ease-spring),width_calc(560ms*var(--vs-speed,1))_var(--ease-spring),height_calc(560ms*var(--vs-speed,1))_var(--ease-spring),box-shadow_calc(320ms*var(--vs-speed,1))_var(--ease-house),opacity_calc(360ms*var(--vs-speed,1))_var(--ease-house),scale_calc(520ms*var(--vs-speed,1))_var(--ease-spring)]",
          "data-dragging:[transition:box-shadow_calc(320ms*var(--vs-speed,1))_var(--ease-house)]",
          "starting:scale-[calc(1-0.1*var(--vs-flourish,1))] starting:opacity-0",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ImageCropperGrid({ className, ...props }: React.ComponentProps<typeof ImageCropperGridPart>) {
  return (
    <ImageCropperGridPart
      className={withClass(
        cn(
          "opacity-0 transition-opacity duration-[calc(240ms*var(--vs-speed,1))] ease-house data-dragging:opacity-100",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ImageCropperHandle({ className, ...props }: React.ComponentProps<typeof ImageCropperHandlePart>) {
  return (
    <ImageCropperHandlePart
      className={withClass(
        cn(
          "[transition:left_calc(560ms*var(--vs-speed,1))_var(--ease-spring),top_calc(560ms*var(--vs-speed,1))_var(--ease-spring),scale_calc(360ms*var(--vs-speed,1))_var(--ease-pop)]",
          "group-data-dragging/vs-cropper:[transition:scale_calc(360ms*var(--vs-speed,1))_var(--ease-pop)]",
          "not-data-disabled:hover:scale-[calc(1+0.45*var(--vs-flourish,1))] data-hovered:scale-[calc(1+0.45*var(--vs-flourish,1))] data-dragging:scale-[calc(1+0.6*var(--vs-flourish,1))]",
          "motion-reduce:[transition:none]!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ImageCropperRotate({ className, ...props }: React.ComponentProps<typeof ImageCropperRotatePart>) {
  return <ImageCropperRotatePart className={withClass(press, className)} {...props} />
}

function ImageCropperFlip({ className, ...props }: React.ComponentProps<typeof ImageCropperFlipPart>) {
  return <ImageCropperFlipPart className={withClass(press, className)} {...props} />
}

export {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
}
