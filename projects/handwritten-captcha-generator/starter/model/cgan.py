"""
cgan.py
-------
Conditional GAN with DCGAN-style convolutional Generator and Discriminator.

Why convolutional rather than fully-connected:

* The original MLP generator predicted all 784 pixels from a flat vector, with
  no notion that neighbouring pixels belong to the same pen stroke. That
  produced salt-and-pepper speckle and broken strokes.
* Its first layer was Linear(110, 128) - a bottleneck immediately after the
  100-dim noise vector. There was not enough capacity there for z to survive
  alongside the label, so the network learned to condition on the label alone
  and ignore z entirely, giving one fixed output per class (mode collapse).

Anti-collapse measures here:

1. The noise vector is projected to a 256x7x7 feature map before any spatial
   upsampling, so z reaches the generator with its information intact.
2. The discriminator carries a minibatch standard-deviation layer. It appends
   the average per-pixel spread across the batch as an extra feature map, so D
   can see how varied a batch is. A generator emitting near-identical samples
   is then detectable and gets penalised - single-image discriminators have no
   way to notice collapse at all.
3. Dropout in D, which keeps it from overpowering G early in training.
"""

import numpy as np
import torch
import torch.nn as nn


def weights_init(m):
    """DCGAN initialisation: N(0, 0.02) for conv and BN layers."""
    classname = m.__class__.__name__
    if "Conv" in classname:
        nn.init.normal_(m.weight.data, 0.0, 0.02)
    elif "BatchNorm" in classname:
        nn.init.normal_(m.weight.data, 1.0, 0.02)
        nn.init.constant_(m.bias.data, 0)


def minibatch_stddev(x, eps=1e-8):
    """Append the mean per-pixel standard deviation across the batch as a channel."""
    if x.size(0) < 2:                      # undefined for a single sample
        extra = torch.zeros(x.size(0), 1, x.size(2), x.size(3), device=x.device)
    else:
        std = torch.sqrt(x.var(dim=0, unbiased=False) + eps)   # (C, H, W)
        extra = std.mean().view(1, 1, 1, 1).expand(x.size(0), 1, x.size(2), x.size(3))
    return torch.cat([x, extra], dim=1)


class Generator(nn.Module):
    """Takes a latent vector z and a class label, returns a 1x28x28 image in [-1, 1]."""

    def __init__(self, z_dim=100, num_classes=10, img_shape=(1, 28, 28), label_dim=50):
        super().__init__()
        self.z_dim = z_dim
        self.img_shape = img_shape

        self.label_emb = nn.Embedding(num_classes, label_dim)

        # Project the concatenated [z ; label embedding] to a 7x7 feature map
        self.project = nn.Sequential(
            nn.Linear(z_dim + label_dim, 256 * 7 * 7),
            nn.BatchNorm1d(256 * 7 * 7),
            nn.ReLU(True),
        )

        self.model = nn.Sequential(
            nn.ConvTranspose2d(256, 128, 4, stride=2, padding=1),   # 7  -> 14
            nn.BatchNorm2d(128),
            nn.ReLU(True),
            nn.ConvTranspose2d(128, 64, 4, stride=2, padding=1),    # 14 -> 28
            nn.BatchNorm2d(64),
            nn.ReLU(True),
            nn.Conv2d(64, img_shape[0], 3, stride=1, padding=1),    # refine, 28x28
            nn.Tanh(),                                              # output in [-1, 1]
        )

        self.apply(weights_init)

    def forward(self, noise, labels):
        # concatenate the latent vector with the class embedding
        x = torch.cat((noise, self.label_emb(labels)), dim=1)
        x = self.project(x).view(-1, 256, 7, 7)
        img = self.model(x)
        return img.view(img.size(0), *self.img_shape)


class Discriminator(nn.Module):
    """Takes an image and a class label, returns the probability the pair is real."""

    def __init__(self, num_classes=10, img_shape=(1, 28, 28)):
        super().__init__()
        self.img_shape = img_shape
        h, w = img_shape[1], img_shape[2]

        # Embed the label to one full image plane, concatenated as an extra channel
        self.label_emb = nn.Embedding(num_classes, h * w)

        self.features = nn.Sequential(
            nn.Conv2d(img_shape[0] + 1, 64, 4, stride=2, padding=1),   # 28 -> 14
            nn.LeakyReLU(0.2, inplace=True),
            nn.Dropout2d(0.25),
            nn.Conv2d(64, 128, 4, stride=2, padding=1),                # 14 -> 7
            nn.BatchNorm2d(128),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Dropout2d(0.25),
        )

        # +1 channel appended by minibatch_stddev
        self.head = nn.Sequential(
            nn.Conv2d(129, 256, 3, stride=2, padding=1),               # 7 -> 4
            nn.BatchNorm2d(256),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Flatten(),
            nn.Linear(256 * 4 * 4, 1),
            nn.Sigmoid(),
        )

        self.apply(weights_init)

    def forward(self, img, labels):
        b = img.size(0)
        img = img.view(b, *self.img_shape)
        # integrate the class label with the image as an additional input channel
        label_map = self.label_emb(labels).view(b, 1, self.img_shape[1], self.img_shape[2])
        x = torch.cat((img, label_map), dim=1)

        x = self.features(x)
        x = minibatch_stddev(x)
        return self.head(x)
