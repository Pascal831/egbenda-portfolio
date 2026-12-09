# Conditional Generative Models for Handwritten CAPTCHAs

This project builds and compares two **conditional generative models** that produce synthetic handwritten
digits for CAPTCHA-style human verification:

- A **Conditional GAN (cGAN)**
- A **Conditional Diffusion Model**

Both are trained on **MNIST** and evaluated on image fidelity (FID), intra-class diversity, conditioning
accuracy, and the usefulness of their output as training data for a classifier tested on real digits.

## Results

| Metric | cGAN (DCGAN + mode-seeking) | Conditional diffusion |
|---|---|---|
| FID (lower is better) | 32.82 | 34.00 |
| Intra-class diversity (real MNIST: 16.97) | 17.79 | - |
| Conditioning accuracy (judge agreement) | **98.4%** | 75.4% |
| Classifier trained on synthetic, tested on real MNIST | **93.9%** | 89.3% |
| Network evaluations per image | **1** | 200 |

**Recommendation: the cGAN**, on conditioning accuracy, downstream usefulness and generation cost. The two
models are tied on FID. The full reasoning and caveats are at the end of `03_evaluation.ipynb`.

## Changes from the starter code

The starter cGAN suffered **total per-class mode collapse**: every sample of a given digit was identical
(FID 231.56, 36.2% downstream accuracy). It was rebuilt in two stages. Each change and its diagnosis is
documented in `01_cGAN_training.ipynb`.

1. **`model/cgan.py` - MLP replaced with a DCGAN-style convolutional Generator and Discriminator.**
   Transposed convolutions removed the speckle the MLP produced. A minibatch standard-deviation layer was
   added to the Discriminator, but it did **not** fix collapse. Training batches mix all ten classes, so a
   collapsed batch still looks varied overall. This is demonstrated numerically in notebook 01.
2. **`training/train_cgan.py` - mode-seeking loss added** (Mao et al., CVPR 2019). The Generator receives
   two noise vectors with the *same* label and is penalised when the outputs look alike. This targets
   per-class collapse directly and raised intra-class diversity from 2.25 to 17.79. The loop also now
   updates the Discriminator first, uses one-sided label smoothing (0.9), and saves Generator and
   Discriminator checkpoints to separate files. The starter version overwrote one with the other.

The public interfaces are unchanged: `Generator`, `Discriminator` and `train_cgan` keep their original
constructor and call signatures, so the notebooks call them exactly as the starter code did.

**Evaluation additions** in `03_evaluation.ipynb`:

- FID and the classifier run on 1000 samples per model rather than one per class.
- A **label-agreement test**: a CNN trained on real MNIST checks whether each synthetic sample is the digit
  it was conditioned on. This explains why the models tie on FID but not on downstream accuracy. FID
  ignores labels, and one in four diffusion samples comes out as the wrong digit.

## Project structure

```text
project/
|-- README.md
|-- __init__.py
|-- starter/
    |-- 00_data_preparation.ipynb
    |-- 01_cGAN_training.ipynb
    |-- 02_diffusion_training.ipynb
    |-- 03_evaluation.ipynb
    |-- data_utils/
    |   |-- dataloader.py        MNIST loading, normalised to [-1, 1]
    |-- model/
    |   |-- __init__.py
    |   |-- cgan.py              DCGAN Generator and Discriminator
    |   |-- diffusion.py         timestep_embedding, ResidualBlock, ConditionalUNet
    |-- training/
    |   |-- train_cgan.py        adversarial loop with mode-seeking loss
    |   |-- train_diffusion.py   linear_beta_schedule, train_diffusion, sample_images
    |-- utils/
        |-- __init__.py
        |-- checkpoint.py        save/load model and optimizer state
        |-- visualize.py         sample grids and comparison plots
```

FID and the downstream classifier are implemented directly in `03_evaluation.ipynb`, so there is no
separate `metrics.py`.

## How to run

Run the notebooks from inside `starter/`, since all imports and paths are relative to it. MNIST downloads
to `../data` and checkpoints are written to `../checkpoints`.

1. `00_data_preparation.ipynb` - downloads MNIST and visualises sample digits.
2. `01_cGAN_training.ipynb` - trains the cGAN (50 epochs), shows a 10x8 class-conditioned grid, and
   measures intra-class diversity.
3. `02_diffusion_training.ipynb` - trains the conditional UNet and samples class-conditioned digits.
4. `03_evaluation.ipynb` - visual comparison, FID, downstream classifier, label-agreement test, and conclusion.

A GPU is strongly recommended. Diffusion sampling runs at about 18.5 images/s on one GPU.

**Reproducibility note:** no random seeds are fixed, and GAN training is noticeably less reproducible than
diffusion training. Two runs of identical cGAN code produced FIDs of 42.31 and 32.82, so re-running
notebook 01 will give different numbers from those reported above. The reported numbers match the
outputs saved in the submitted notebooks.
