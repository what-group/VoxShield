import en from "../scripts/en.json"
import hi from "../scripts/hi.json"
import kn from "../scripts/kn.json"
import { parsePack } from "./pack"

export const PACKS = [en, hi, kn].map(parsePack)
