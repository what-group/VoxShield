import en from "../scripts/en.json"
import hi from "../scripts/hi.json"
import kn from "../scripts/kn.json"
import { blend, parsePack } from "./pack"

const english = parsePack(en)

export const PACKS = [english, ...[hi, kn].map((pack) => blend(parsePack(pack), english))]
