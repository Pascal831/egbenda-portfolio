"""
train_cgan.py
-------------
Reusable training function for cGAN experiments.

Stability and diversity measures, and why:

1. Discriminator is updated BEFORE the generator, each on its own freshly
   sampled batch of fakes.
2. One-sided label smoothing: D is trained towards 0.9 rather than 1.0 for real
   images, so it cannot saturate and starve G of gradient.
3. Mode-seeking regularisation (Mao et al., "Mode Seeking Generative
   Adversarial Networks for Diverse Image Synthesis", CVPR 2019).

   Diagnostic: with a standard adversarial loss this generator learned to
   ignore z and emit one fixed image per class. Intra-class diversity measured
   ~2 against ~17 for real MNIST. The minibatch-stddev layer in D could not
   catch it, because training batches mix all 10 classes and so still show high
   pixel variance overall even when every class is collapsed.

   The fix feeds G two noise vectors z1, z2 with the SAME label and measures

       ratio = mean|G(z1,c) - G(z2,c)| / mean|z1 - z2|

   G then minimises 1 / ratio. If two different noise vectors produce the same
   image, the ratio is ~0 and the penalty explodes, so G is forced to make its
   output depend on z within every class.
"""

import torch

from utils.checkpoint import save_checkpoint


def train_cgan(
    generator,
    discriminator,
    dataloader,
    optimizer_G,
    optimizer_D,
    criterion,
    device,
    z_dim,
    num_classes,
    epochs=50,
    real_label=0.9,
    g_steps=1,
    lambda_ms=1.0,
):
    generator.train()
    discriminator.train()
    eps = 1e-5

    for epoch in range(epochs):
        for imgs, labels in dataloader:
            imgs, labels = imgs.to(device), labels.to(device)
            batch_size = imgs.size(0)

            smooth_valid = torch.full((batch_size, 1), real_label, device=device)
            valid = torch.ones(batch_size, 1, device=device)
            fake = torch.zeros(batch_size, 1, device=device)

            # ---- Discriminator ----
            optimizer_D.zero_grad()

            real_loss = criterion(discriminator(imgs, labels), smooth_valid)

            z = torch.randn(batch_size, z_dim, device=device)
            gen_labels = torch.randint(0, num_classes, (batch_size,), device=device)
            with torch.no_grad():
                fake_imgs = generator(z, gen_labels)
            fake_loss = criterion(discriminator(fake_imgs, gen_labels), fake)

            d_loss = (real_loss + fake_loss) / 2
            d_loss.backward()
            optimizer_D.step()

            # ---- Generator ----
            for _ in range(g_steps):
                optimizer_G.zero_grad()

                gen_labels = torch.randint(0, num_classes, (batch_size,), device=device)
                z1 = torch.randn(batch_size, z_dim, device=device)
                z2 = torch.randn(batch_size, z_dim, device=device)

                # one forward pass for both halves, so BatchNorm sees them together
                both = generator(torch.cat([z1, z2]), torch.cat([gen_labels, gen_labels]))
                img1, img2 = both[:batch_size], both[batch_size:]

                # adversarial (non-saturating) loss on both halves
                adv_loss = criterion(
                    discriminator(both, torch.cat([gen_labels, gen_labels])),
                    torch.cat([valid, valid]),
                )

                # mode-seeking term: same label, different z -> must differ
                ratio = torch.mean(torch.abs(img1 - img2)) / torch.mean(torch.abs(z1 - z2))
                ms_loss = 1.0 / (ratio + eps)

                g_loss = adv_loss + lambda_ms * ms_loss
                g_loss.backward()
                optimizer_G.step()

        print(
            f"[Epoch {epoch+1}/{epochs}] D loss: {d_loss.item():.4f} | "
            f"G adv: {adv_loss.item():.4f} | MS ratio: {ratio.item():.4f}"
        )

        if (epoch + 1) % 10 == 0:
            save_checkpoint(
                generator, optimizer_G, epoch=epoch + 1,
                loss=g_loss.item(), name="cgan_generator",
            )
            save_checkpoint(
                discriminator, optimizer_D, epoch=epoch + 1,
                loss=d_loss.item(), name="cgan_discriminator",
            )
