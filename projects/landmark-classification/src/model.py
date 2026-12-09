import torch
import torch.nn as nn


def conv_block(in_channels: int, out_channels: int, n_convs: int = 1) -> nn.Sequential:
    """
    A stack of `n_convs` 3x3 convolutions (each followed by batch norm and ReLU),
    terminated by a 2x2 max pool that halves the spatial resolution.
    """
    layers = []
    channels = in_channels

    for _ in range(n_convs):
        layers.extend(
            [
                nn.Conv2d(channels, out_channels, kernel_size=3, padding=1, bias=False),
                nn.BatchNorm2d(out_channels),
                nn.ReLU(inplace=True),
            ]
        )
        channels = out_channels

    layers.append(nn.MaxPool2d(2, 2))

    return nn.Sequential(*layers)


# define the CNN architecture
class MyModel(nn.Module):
    def __init__(self, num_classes: int = 1000, dropout: float = 0.7) -> None:

        super().__init__()

        # Feature extractor: 5 downsampling stages, 224 -> 112 -> 56 -> 28 -> 14 -> 7.
        self.features = nn.Sequential(
            conv_block(3, 32, n_convs=1),      # 224 -> 112
            conv_block(32, 64, n_convs=1),     # 112 -> 56
            conv_block(64, 128, n_convs=2),    # 56  -> 28
            conv_block(128, 256, n_convs=2),   # 28  -> 14
            conv_block(256, 512, n_convs=2),   # 14  -> 7
        )

        # Global average pooling keeps the classifier small and shift-tolerant.
        self.avgpool = nn.AdaptiveAvgPool2d((1, 1))

        self.classifier = nn.Sequential(
            nn.Flatten(),
            nn.Dropout(p=dropout),
            nn.Linear(512, 512),
            nn.BatchNorm1d(512),
            nn.ReLU(inplace=True),
            nn.Dropout(p=dropout),
            nn.Linear(512, num_classes),
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.features(x)
        x = self.avgpool(x)
        x = self.classifier(x)

        return x


######################################################################################
#                                     TESTS
######################################################################################
import pytest


@pytest.fixture(scope="session")
def data_loaders():
    from .data import get_data_loaders

    return get_data_loaders(batch_size=2)


def test_model_construction(data_loaders):

    model = MyModel(num_classes=23, dropout=0.3)

    dataiter = iter(data_loaders["train"])
    images, labels = dataiter.__next__()

    out = model(images)

    assert isinstance(
        out, torch.Tensor
    ), "The output of the .forward method should be a Tensor of size ([batch_size], [n_classes])"

    assert out.shape == torch.Size(
        [2, 23]
    ), f"Expected an output tensor of size (2, 23), got {out.shape}"
