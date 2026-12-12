#!/usr/bin/env bash
set -euo pipefail
mkdir -p sources build
if [ ! -d sources/upstream/.git ]; then
  git clone https://github.com/nlapier2/MsCAVIAR.git sources/upstream
fi
test -z "$(git -C sources/upstream status --porcelain)"
git -C sources/upstream checkout --detach ee73afe9414fcd5e9791a58acab76601fbe3acc6
/opt/homebrew/bin/g++-15 -O2 -std=c++11 -fopenmp -Isources/upstream/armadillo/include -I/opt/homebrew/opt/gsl/include -DARMA_DONT_USE_WRAPPER sources/upstream/MsCaviar.cpp sources/upstream/MsPostCal.cpp sources/upstream/MsUtil.cpp -L/opt/homebrew/opt/openblas/lib -lopenblas -L/opt/homebrew/opt/gsl/lib -lgsl -lgslcblas -o build/MsCAVIAR
