// Poruke Zod gresaka na srpskom; podrazumevane poruke biblioteke su na engleskom.
import { z } from "zod";

const tipovi: Record<string, string> = {
  string: "tekst",
  number: "broj",
  int: "ceo broj",
  boolean: "logicka vrednost (true/false)",
  date: "datum",
  array: "lista",
  object: "objekat",
};

function jedinica(poreklo: string, granica: number | bigint) {
  if (poreklo === "string") return `${granica} znakova`;
  if (poreklo === "array" || poreklo === "set") return `${granica} stavki`;
  return String(granica);
}

z.config({
  customError: (problem) => {
    switch (problem.code) {
      case "invalid_type":
        return problem.input === undefined
          ? "Polje je obavezno."
          : `Ocekivana vrednost je ${tipovi[problem.expected] ?? problem.expected}.`;
      case "too_small":
        return `Najmanje dozvoljeno je ${jedinica(problem.origin, problem.minimum)}.`;
      case "too_big":
        return `Najvise dozvoljeno je ${jedinica(problem.origin, problem.maximum)}.`;
      case "invalid_format":
        return problem.format === "email" ? "Email nije ispravan." : "Vrednost nije u ispravnom formatu.";
      case "invalid_value":
        return `Dozvoljene vrednosti su: ${problem.values.join(", ")}.`;
      case "unrecognized_keys":
        return `Nepoznata polja: ${problem.keys.join(", ")}.`;
      default:
        return "Vrednost nije ispravna.";
    }
  },
});
